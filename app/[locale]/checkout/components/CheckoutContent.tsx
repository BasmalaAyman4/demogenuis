// components/checkout/CheckoutContent.tsx
'use client';

import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { useParams } from 'next/navigation';
import { useSession } from '@/hooks/useSession';
import { useCheckout } from '@/hooks/useCheckout';
import { useAddressManagement } from '@/hooks/useAddressManagement';
import { AddressManager } from '@/components/common/AddressManager';
import type {useCheckoutChoices} from '@/components/shared/builders/CheckoutChoices';
import CommerceSurface from '@/components/shared/builders/CommerceSurface';
import { CheckoutSkeleton } from './CheckoutSkeleton';

export function CheckoutContent({
  surface,
  complete,
}: {
  surface: React.ComponentProps<typeof CommerceSurface>;
  complete: (result: unknown) => void;
}) {
  const params = useParams();
  const locale = (params?.locale as string) || 'ar';
  const { session } = useSession();
  const userId = session?.user?.id;

  const voucher=(surface.coupon as {current?:{id:number,docType:number,docValue:number}})?.current
  const choices=surface.choices as ReturnType<typeof useCheckoutChoices>
  const {
    basicData,
    loading,
    submitting,
    selectedAddress,

    selectedCard,
    anotherMobile,
    userName,
    setSelectedAddress,

    setSelectedCard,
    setAnotherMobile,
    setUserName,
    calculations,

    handleCheckout,
    isAuthenticated,

    error,
    retryFetch,
    refreshBasicData, // New: refresh checkout data
  } = useCheckout({locale,voucher,visa:choices.visa,paymentType:choices.method,branch:choices.chosen?.branchCode});

  // Address management with callback to refresh checkout data
  const addressManagement = useAddressManagement({
    locale,
    userId,
    autoFetch: true,
    onAddressChange: () => {
      // Refresh checkout data when addresses change
      refreshBasicData();
    },
  });

  // Auto-select default address when addresses are loaded
  useEffect(() => {
    if (addressManagement.addresses.length > 0 && !selectedAddress) {
      const defaultAddr = addressManagement.defaultAddress || addressManagement.addresses[0];
      setSelectedAddress(defaultAddr);
    }
  }, [addressManagement.addresses, addressManagement.defaultAddress, selectedAddress, setSelectedAddress]);

  const { t } = surface;
  const ar = locale === 'ar';
  if (loading) return <CheckoutSkeleton />;
  if (!basicData && error)
    return (
      <CommerceSurface
        {...surface}
        state="error"
        error={error}
        actions={{ ...surface.actions, retry: retryFetch }}
      />
    );
  const slots = {
    member: true,
    addressSelected: !!selectedAddress,
    contact: (
      <>
        <label>
          {ar ? 'الاسم' : 'Name'}
          <input required value={userName} onChange={(e) => setUserName(e.target.value)} />
        </label>
        {t.alternative && (
          <label>
            {ar ? 'رقم إضافي (اختياري)' : 'Another phone (optional)'}
            <input type="tel" value={anotherMobile} onChange={(e) => setAnotherMobile(e.target.value)} />
          </label>
        )}
      </>
    ),
    address: (
      <AddressManager
        mode="select"
        addresses={addressManagement.addresses}
        governorates={addressManagement.governorates}
        selectedAddress={selectedAddress}
        onSelectAddress={setSelectedAddress}
        onAdd={addressManagement.addAddress}
        onUpdate={addressManagement.updateAddress}
        loading={addressManagement.loadingAddresses}
        isSubmitting={addressManagement.submittingAddress}
        title={locale == 'en' ? 'Delivery Address' : 'عنوان التسليم'}
        description={
          locale == 'en'
            ? 'Choose where you want your order delivered'
            : 'اختر المكان الذي تريد تسليم طلبك فيه'
        }
        showAddButton={true}
        allowEdit={true}
        allowDelete={false}
        allowSetDefault={false}
        emptyStateMessage={locale == 'en' ? 'No saved addresses yet' : 'لا توجد عناوين محفوظة حتى الآن'}
        emptyStateAction={locale == 'en' ? 'Add Your First Address' : 'أضف عنوانك الأول'}
        locale={locale}
      />
    ),
    payment:{cards:basicData?.visaTokens||[],selected:selectedCard,choose:setSelectedCard},
  };
  return (
    <CommerceSurface
      {...surface}
      slots={slots}
      totals={calculations}
      busy={submitting}
      error={error || ''}
      actions={{
        ...surface.actions,
        missingAddress: () => toast.error(ar ? 'اختر عنوان التوصيل' : 'Choose a delivery address'),
        submit: async () => {
          if ((choices.pickup&&!choices.chosen)||submitting || !isAuthenticated) return;
          const result = await handleCheckout();
          if (result.success) complete(result.data);
        },
      }}
    />
  );
}
