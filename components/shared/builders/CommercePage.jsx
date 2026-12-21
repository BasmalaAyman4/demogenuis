'use client';
import {useSession} from '@/hooks/useSession'
import { useEffect,useRef, useState, lazy, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { useAddressManagement } from '@/hooks/useAddressManagement';
import { api } from '@/lib/api-client';
import { commerceModel, guestOrder, subtotal,voucherAmount } from './commerceModel.mjs';
import CommerceSurface from './CommerceSurface';
import {useCheckoutChoices} from './CheckoutChoices'
import { guestFields } from './GuestFields';
const MemberCheckout = lazy(() =>
  import('@/app/[locale]/checkout/components/CheckoutContent').then((m) => ({ default: m.CheckoutContent })),
);
function GuestCheckout({ surface, complete, clear }) {
  const { locale, t, items } = surface,
    ar = locale === 'ar';
  const {
    governorates,
    loadingGovernorates,
    fetchGovernorates,
    error: addressError,
  } = useAddressManagement({ locale, autoFetch: true });
  const [values, set] = useState({}),
    [busy, wait] = useState(false),
    [error, fail] = useState('');
  const lock = useRef(false);
  const region = governorates.find((r) => String(r.code) === values.governorateCode);
  const {choices}=surface
 const fee=choices.pickup?0:region?.internalSalesManFees;
  const slots = guestFields(
    t,
    locale,
    values,
    (key, v) => set((old) => ({ ...old, [key]: v })),
    governorates,
  );
  async function submit() {
    if (lock.current || !items.length) return;
    if(choices.method!==1)return;
    if (choices.pickup?!choices.chosen:!region || fee == null) {
      fail(ar ? 'اختر محافظة متاحة للشحن' : 'Select an available delivery region');
      return;
    }
    lock.current = true;
    wait(true);
    fail('');
    try {
      const response = await api.post(
        '/api/CheckOut/checkoutWithoutLogin',
        guestOrder(values, items,choices.chosen),
        locale,
        { retries: 0 },
      );
      const body = response.data;
      if (
        !response.success ||
        !body ||
        body.success === false ||
        body.isSuccess === false ||
        body.data === false ||
        body.status === false ||
        body === 0
      )
        throw Error(
          response.error || body?.message || (ar ? 'تعذر تأكيد الطلب' : 'Order could not be confirmed'),
        );
      complete(body);
      clear();
    } catch (e) {
      fail(e.message);
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  if (addressError && !governorates.length)
    return (
      <CommerceSurface
        {...surface}
        state="error"
        error={addressError}
        actions={{ ...surface.actions, retry: fetchGovernorates }}
      />
    );
  return (
    <CommerceSurface
      {...surface}
      error={error}
      busy={busy || loadingGovernorates}
      slots={slots}
      totals={fee == null ? {} : { finalShipping: fee, total: subtotal(items) + Number(fee) }}
      actions={{ ...surface.actions, submit }}
    />
  );
}
export default function CommercePage({ page, template = null }) {
  const { locale } = useParams(),
    router = useRouter(),
    cart = useCart();
  const [fallback] = useState(() => commerceModel(page).createSection());
  const [voucher,setVoucher]=useState(null)
  const {session}=useSession()
  const userId=session?.user?.id
  const signature=JSON.stringify([userId,cart.cartData.map(p=>[p.id,p.quantity,p.price])])
  const key='store.cart.coupon'
  useEffect(()=>{
   if(!cart.ready||!userId)return
   try{const saved=JSON.parse(sessionStorage.getItem(key));if(saved?.signature===signature&&Date.now()-saved.time<900000)setVoucher(saved)}catch{}
  },[signature,cart.ready,userId])
  function saveCoupon(next){setVoucher(next);try{if(next)sessionStorage.setItem(key,JSON.stringify(next));else sessionStorage.removeItem(key)}catch{}}
  const current=userId&&voucher?.signature===signature?voucher:null
  const coupon={enabled:!!userId,current,clear:()=>saveCoupon(null),apply:async code=>{
   if(!userId)return false
   const response=await api.get('/api/Voucher/checkVoucher?'+new URLSearchParams({userId:String(userId),Bid:code}),locale,{skipCache:true})
   const data=response.data?.data
   if(!response.success||response.data?.success===false||!data?.id||!voucherAmount(data,subtotal(cart.cartData)))return false
   saveCoupon({signature,time:Date.now(),code,id:data.id,docType:data.docType,docValue:data.docValue})
   return true
  }}
  const [receipt, finish] = useState(null);
  const t = page === 'cart' ? cart.design : template || fallback;
  const home = () => router.push('/' + locale);
  const actions = {
    home,
    back: page === 'cart' ? home : () => router.push('/' + locale + '/cart'),
    login: () =>
      router.push('/' + locale + '/signin?redirect=' + encodeURIComponent('/' + locale + '/' + page)),
    retry: cart.refreshCart,
    update: cart.updateQuantity,
    remove: cart.removeFromCart,
    submit: () => router.push('/' + locale + '/checkout'),
  };
  const state = receipt
    ? 'success'
    : !cart.ready
      ? 'loading'
      : cart.blocked
        ? 'blocked'
        : cart.failed
          ? 'error'
          : '';
  const choices=useCheckoutChoices(page==='checkout'&&!state&&cart.cartData.length?process.env.NEXT_PUBLIC_API_URL+'/api':null,locale)
  const surface = {
    choices,coupon,
    page,
    t,
    locale,
    state,
    actions,
    items: receipt?.items || cart.cartData,
    busy: cart.isLoading,
    orderNo: receipt?.number,receipt,
    error: cart.failed ? (locale === 'ar' ? 'تعذر تحميل السلة' : 'Unable to load cart') : '',
  };
  function complete(body) {
    const data = body?.data ?? body;
    saveCoupon(null);finish({method:choices.method,date:data?.orderDate,items: cart.cartData, number: data?.orderNo ?? data?.orderId });
  }
  if (state || page === 'cart' || !cart.cartData.length) return <CommerceSurface {...surface} />;
  if (cart.guest) return <GuestCheckout surface={surface} complete={complete} clear={cart.clearGuest} />;
  return (
    <Suspense fallback={<CommerceSurface {...surface} state="loading" />}>
      <MemberCheckout surface={surface} complete={complete} />
    </Suspense>
  );
}
