import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import type {
  CartItem,
  CartPackageItem,
  CartSummary,
} from '@/types/cart';
import type { MaintenancePackage, AddonOption } from '@/types/maintenance';
import type { SelectedVehicle } from '@/types/vehicle';
import type { CatalogVehicleProduct } from '@/services/catalogService';
import { catalogProductToCartItem } from '@/adapters/productCartAdapter';
import { SITE_CONFIG } from '@/constants/contact';

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (
    pkg: MaintenancePackage,
    vehicle?: SelectedVehicle,
    addons?: AddonOption[]
  ) => void;
  addSingleProductToCart: (
    product: CatalogVehicleProduct,
    vehicle: SelectedVehicle
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  summary: CartSummary;
}

const CART_STORAGE_KEY = 'otobakimseti_cart_v1';
const STANDARD_SHIPPING_FEE = 79;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item: any) => {
            // Backward-compatible hydration for existing legacy package items
            if (!item.type && item.package) {
              return {
                ...item,
                type: 'package' as const,
              };
            }
            return item as CartItem;
          });
        }
      }
    } catch (e) {
      console.error('[CartContext] localStorage okunamadı:', e);
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('[CartContext] localStorage kaydedilemedi:', e);
    }
  }, [items]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);

  const addToCart = useCallback(
    (
      pkg: MaintenancePackage,
      vehicle?: SelectedVehicle,
      addons: AddonOption[] = []
    ) => {
      const addonsSum = addons.reduce((sum, a) => sum + a.price, 0);
      const unitPrice = pkg.basePrice + addonsSum;
      const originalUnitPrice = pkg.originalPrice + addonsSum;

      // Unique line key based on package id, vehicle id, and sorted addon ids
      const sortedAddonIds = addons
        .map((a) => a.id)
        .sort()
        .join(',');
      const lineKey = `${pkg.id}_${vehicle?.model?.id || 'any'}_${
        vehicle?.engine?.id || 'any'
      }_${sortedAddonIds}`;

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex((item) => item.id === lineKey);

        if (existingIndex > -1) {
          const updated = [...prevItems];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1,
          };
          return updated;
        }

        const newItem: CartPackageItem = {
          type: 'package',
          id: lineKey,
          package: pkg,
          vehicle,
          selectedAddons: addons,
          unitPrice,
          originalUnitPrice,
          quantity: 1,
        };

        return [...prevItems, newItem];
      });

      // Automatically open the cart drawer when a package is added
      setIsCartOpen(true);
    },
    []
  );

  const addSingleProductToCart = useCallback(
    (product: CatalogVehicleProduct, vehicle: SelectedVehicle) => {
      // 1. Adapter validation: throws if basePrice <= 0 or vehicleId missing
      const newItem = catalogProductToCartItem(product, vehicle);

      setItems((prevItems) => {
        const existingIndex = prevItems.findIndex((item) => item.id === newItem.id);

        if (existingIndex > -1) {
          const updated = [...prevItems];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1,
          };
          return updated;
        }

        return [...prevItems, newItem];
      });

      // Automatically open the cart drawer when a single product is added
      setIsCartOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } else {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // Summary calculations
  const summary: CartSummary = useMemo(() => {
    const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = items.reduce(
      (acc, item) => acc + item.unitPrice * item.quantity,
      0
    );
    const originalSubtotal = items.reduce(
      (acc, item) => acc + item.originalUnitPrice * item.quantity,
      0
    );
    const discountTotal = Math.max(0, originalSubtotal - subtotal);
    const freeShippingThreshold = SITE_CONFIG.freeShippingLimit || 1500;
    const isFreeShipping = subtotal >= freeShippingThreshold || subtotal === 0;
    const shippingTotal = isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    const total = subtotal + shippingTotal;
    const freeShippingRemaining = Math.max(0, freeShippingThreshold - subtotal);

    return {
      subtotal,
      originalSubtotal,
      discountTotal,
      shippingTotal,
      total,
      itemCount,
      freeShippingThreshold,
      freeShippingRemaining,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        addSingleProductToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
