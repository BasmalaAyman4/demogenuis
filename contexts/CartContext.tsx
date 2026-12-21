// contexts/CartContext.tsx
'use client';

import { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode } from 'react';
import { useSession } from '@/hooks/useSession';
import { api } from '@/lib/api-client';
import {
  afterAdding,
  addGuestItem,
  cartQuantity,
  commerceModel,
} from '@/components/shared/builders/commerceModel.mjs';
import type { AddToCartParams } from '@/types/cart';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
const guestKey = 'store.guest.cart.v1';
function readGuest(): Product[] {
  try {
    const data = JSON.parse(localStorage.getItem(guestKey) || '[]');
    return Array.isArray(data)
      ? data.filter(
          (p) =>
            p?.itemCode && Number.isSafeInteger(p.quantity) && p.quantity > 0 && Number.isFinite(p.price),
        )
      : [];
  } catch {
    return [];
  }
}
type Design = ReturnType<ReturnType<typeof commerceModel>['createSection']>;

interface Product {
  id: number;
  userId: number;
  itemCode: string;
  itemName: string;
  itemColor: number;
  colorName: string;
  itemSize: number;
  sizeName: string;
  quantity: number;
  productPic: string;
  price: number;
}

interface CartContextType {
  design: Design;
  blocked: boolean;
  guest: boolean;
  ready: boolean;
  failed: boolean;
  addGuest: (item: AddToCartParams) => boolean;
  clearGuest: () => void;
  updateQuantity: (id: number, n: number) => Promise<void>;
  afterAdd: (mode?: string) => void;
  cartCount: number;
  cartData: Product[];
  isLoading: boolean;
  refreshCart: () => Promise<void>;
  removeFromCart: (itemId: number) => Promise<boolean>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
  requireLogin: boolean;
  template?: Design | null;
  locale?: string;
}

export function CartProvider({ children, requireLogin, template, locale = 'ar' }: CartProviderProps) {
  const { session, loading } = useSession();
  const [cartData, setCartData] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const userId = session?.user?.id;

  const router = useRouter();
  const [fallback] = useState(() => commerceModel('cart').createSection());
  const design = template || fallback;
  const guest = !loading && !userId && !requireLogin;
  const blocked = !loading && !userId && requireLogin;
  const [owner, setOwner] = useState('');
  const [failed, setFailed] = useState(false);
  const identity = userId ? 'user:' + userId : guest ? 'guest' : 'locked';
  const ready = !loading && (blocked || identity === owner);
  const commitGuest = useCallback(
    (items: Product[]) => {
      try {
        localStorage.setItem(guestKey, JSON.stringify(items));
        setCartData(items);
        setOwner('guest');
        return true;
      } catch {
        toast.error(locale === 'ar' ? 'تعذر حفظ السلة' : 'Unable to save cart');
        return false;
      }
    },
    [locale],
  );
  const addGuest = useCallback(
    (p: AddToCartParams) =>
      guest &&
      commitGuest(
        addGuestItem(readGuest(), {
          ...p,
          itemCode: String(p.itemCode),
          itemSize: p.itemSize ?? 0,
          quantity: p.quantity || 1,
          id: Date.now(),
          userId: 0,
        }),
      ),
    [guest, commitGuest],
  );
  const afterAdd = useCallback(
    (mode?: string) => {
      const next = afterAdding(design.after, mode);
      if (next === 'cart' || next === 'checkout') router.push('/' + locale + '/' + next);
      else if (next === 'message') toast.success(locale === 'ar' ? 'تمت الإضافة للسلة' : 'Added to cart');
    },
    [design.after, locale, router],
  );
  const latest = useRef(0);
  // Fetch cart data
  const refreshCart = useCallback(async () => {
    const request = ++latest.current;
    if (!userId) {
      setIsLoading(false);
      setCartData(guest ? readGuest() : []);
      setOwner(identity);
      setFailed(false);
      return;
    }

    setIsLoading(true);
    setFailed(false);
    try {
      const response = await api.get(`/api/UserCart/getUserCart?userId=${userId}`, locale, {
        skipCache: true,
      });

      if (request !== latest.current) return;
      if (response.success && response.data?.data) {
        const data = Array.isArray(response.data.data) ? response.data.data : [];
        setCartData(data);
      } else {
        setFailed(!response.success);
        setCartData([]);
      }
    } catch (error) {
      if (request !== latest.current) return;
      setFailed(true);
      setCartData([]);
    } finally {
      if (request === latest.current) {
        setIsLoading(false);
        setOwner(identity);
      }
    }
  }, [userId, locale, guest, identity]);
  const updateQuantity = useCallback(
    async (id: number, n: number) => {
      if (!Number.isSafeInteger(n) || n < 1 || n > 999) return;
      if (guest) {
        commitGuest(readGuest().map((p) => (p.id === id ? { ...p, quantity: n } : p)));
        return;
      }
      if (!userId) return;
      setIsLoading(true);
      try {
        const r = await api.post('/api/UserCart/updateCart', { id, quantity: n }, locale);
        if (r.success) await refreshCart();
        else toast.error(r.error || 'Unable to update quantity');
      } finally {
        setIsLoading(false);
      }
    },
    [guest, commitGuest, userId, locale, refreshCart],
  );

  // Remove item from cart
  const removeFromCart = useCallback(
    async (itemId: number): Promise<boolean> => {
      if (guest) return commitGuest(readGuest().filter((p) => p.id !== itemId));
      if (!userId) {
        toast.error('Please login to modify cart');
        return false;
      }

      setIsLoading(true);
      // Optimistic update
      const previousData = [...cartData];

      setCartData((prev) => prev.filter((item) => item.id !== itemId));

      try {
        const response = await api.post(`/api/UserCart/deleteCartItem?id=${itemId}`, null, locale);

        if (response.success) {
          toast.success('Item removed from cart');
          // Optionally refresh to sync with server
          // await refreshCart();
          return true;
        } else {
          // Rollback on failure
          setCartData(previousData);
          toast.error(response.error || 'Failed to remove item');
          return false;
        }
      } catch (error) {
        // Rollback on error
        setCartData(previousData);
        toast.error('Failed to remove item from cart');
        console.error('Remove from cart error:', error);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [userId, locale, cartData, guest, commitGuest],
  );

  // Listen to cart update events
  useEffect(() => {
    const handleCartUpdate = () => refreshCart();
    window.addEventListener('cart-updated', handleCartUpdate);
    return () => window.removeEventListener('cart-updated', handleCartUpdate);
  }, [refreshCart]);

  useEffect(() => {
    if (loading) return;
    void refreshCart();
    if (!guest) return;
    const sync = (event: StorageEvent) => {
      if (event.key === guestKey) void refreshCart();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [loading, guest, refreshCart]);
  return (
    <CartContext.Provider
      value={{
        design,
        blocked,
        guest,
        ready,
        failed,
        addGuest,
        updateQuantity,
        afterAdd,
        clearGuest: () => {
          if (guest) commitGuest([]);
        },
        cartCount: ready && !blocked ? cartQuantity(cartData, design.count) : 0,
        cartData: ready && !blocked ? cartData : [],
        isLoading,
        refreshCart,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
