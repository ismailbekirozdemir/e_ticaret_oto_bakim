import React from 'react';
import { Car, ShieldCheck, ShoppingBag } from 'lucide-react';
import type { SelectedVehicle } from '@/types/vehicle';

export interface MobileBottomBarProps {
  selectedVehicle?: SelectedVehicle;
  onOpenVehiclePicker: () => void;
  onOpenChassisModal: () => void;
  onOpenCart: () => void;
  cartCount?: number;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  selectedVehicle,
  onOpenVehiclePicker,
  onOpenChassisModal,
  onOpenCart,
  cartCount = 0,
}) => {
  const hasVehicle = Boolean(
    selectedVehicle?.brand && selectedVehicle?.model
  );

  return (
    <div
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom,0px)]"
      role="navigation"
      aria-label="Mobil Hızlı İşlemler"
    >
      <div className="grid grid-cols-3 h-16 max-w-md mx-auto px-2 items-center">
        {/* 1. Araç Seç / Seçili Araç */}
        <button
          type="button"
          onClick={onOpenVehiclePicker}
          className={`flex flex-col items-center justify-center h-full py-1 px-2 rounded-lg transition-colors cursor-pointer group active:scale-95 ${
            hasVehicle
              ? 'text-primary-600 hover:text-primary-700'
              : 'text-text-secondary hover:text-text-primary'
          }`}
          aria-label={
            hasVehicle
              ? `Seçili araç: ${selectedVehicle?.brand?.name} ${selectedVehicle?.model?.name}`
              : 'Araç Seç'
          }
        >
          <div className="relative">
            <Car
              className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                hasVehicle ? 'text-primary-600' : 'text-text-secondary'
              }`}
            />
            {hasVehicle && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-surface animate-pulse" />
            )}
          </div>
          <span className="text-[11px] font-medium tracking-tight truncate max-w-[90px] mt-1">
            {hasVehicle
              ? `${selectedVehicle?.brand?.name} ${selectedVehicle?.model?.name}`
              : 'Araç Seç'}
          </span>
        </button>

        {/* 2. Şasi ile Parça Doğrula */}
        <button
          type="button"
          onClick={onOpenChassisModal}
          className="flex flex-col items-center justify-center h-full py-1 px-2 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer group active:scale-95"
          aria-label="Şasi Numarası ile Uyum Doğrula"
        >
          <div className="relative">
            <ShieldCheck className="w-5 h-5 text-text-secondary group-hover:text-primary-600 transition-colors group-hover:scale-110" />
          </div>
          <span className="text-[11px] font-medium tracking-tight mt-1">
            Şasi Doğrula
          </span>
        </button>

        {/* 3. Sepetim */}
        <button
          type="button"
          onClick={onOpenCart}
          className="flex flex-col items-center justify-center h-full py-1 px-2 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer group active:scale-95 relative"
          aria-label={`Sepetim, ${cartCount} ürün`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 text-text-secondary group-hover:text-primary-600 transition-colors group-hover:scale-110" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-primary-600 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center ring-2 ring-surface shadow-xs">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium tracking-tight mt-1">
            Sepetim
          </span>
        </button>
      </div>
    </div>
  );
};
