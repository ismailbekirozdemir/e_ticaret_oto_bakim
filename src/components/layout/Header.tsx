import React from 'react';
import {
  Car,
  FileSearch,
  ShoppingCart,
  ChevronDown,
  Menu,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { SITE_CONFIG } from '@/constants/branding';
import { Button } from '@/components/common/Button';
import type { SelectedVehicle } from '@/types/vehicle';

export interface HeaderProps {
  selectedVehicle?: SelectedVehicle;
  cartCount?: number;
  cartTotal?: number;
  onOpenVehiclePicker: () => void;
  onOpenChassisModal: () => void;
  onOpenCart?: () => void;
  onToggleMobileMenu?: () => void;
  onLogoClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  selectedVehicle,
  cartCount = 0,
  cartTotal = 0,
  onOpenVehiclePicker,
  onOpenChassisModal,
  onOpenCart,
  onToggleMobileMenu,
  onLogoClick,
}) => {
  const hasVehicle = Boolean(
    selectedVehicle?.brand && selectedVehicle?.model
  );

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 text-slate-900 sticky top-0 z-40 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20 gap-3 sm:gap-6">
          {/* 1. SOL: Mobil Menü Butonu & Marka Logosu */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Menüyü Aç"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Logo & Marka */}
            <a
              href="/"
              onClick={(e) => {
                if (onLogoClick) {
                  e.preventDefault();
                  onLogoClick();
                }
              }}
              className="flex items-center gap-2.5 sm:gap-3 group shrink-0 select-none"
            >
              {/* Geometrik Modern Otomotiv Amblemi */}
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs group-hover:bg-primary-600 transition-colors">
                <SlidersHorizontal className="w-5 h-5 text-primary-400 group-hover:text-white transition-colors" />
              </div>

              <div className="flex flex-col">
                <span className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight leading-tight">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="text-[11px] text-slate-500 font-medium tracking-normal hidden sm:block">
                  {SITE_CONFIG.tagline}
                </span>
              </div>
            </a>
          </div>

          {/* 2. ORTA: Masaüstü Hızlı Navigasyon & Araç Seçici */}
          <div className="hidden lg:flex items-center gap-6 flex-1 justify-center max-w-2xl">
            {/* Hızlı Sayfa İçi Linkler */}
            <nav className="flex items-center gap-5 text-xs font-semibold text-slate-600">
              <a
                href="#uyumlu-urunler"
                className="hover:text-primary-600 transition-colors"
              >
                Uyumlu Parçalar
              </a>
              <a
                href="#nasil-calisir"
                className="hover:text-primary-600 transition-colors"
              >
                Nasıl Çalışır?
              </a>
              <a
                href="#sss"
                className="hover:text-primary-600 transition-colors"
              >
                Sıkça Sorulanlar
              </a>
            </nav>

            {/* Merkezi Araç Seçici Butonu */}
            <button
              type="button"
              onClick={onOpenVehiclePicker}
              className={`flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl border text-left transition-all duration-150 cursor-pointer text-xs ${
                hasVehicle
                  ? 'bg-slate-50 border-emerald-300 text-slate-900 hover:bg-emerald-50/50 shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 truncate max-w-[240px]">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    hasVehicle
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  <Car className="w-4 h-4" />
                </div>
                <div className="truncate">
                  {hasVehicle ? (
                    <>
                      <div className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Seçili Araç</span>
                      </div>
                      <div className="font-bold text-slate-900 truncate">
                        {selectedVehicle?.brand?.name} {selectedVehicle?.model?.name}{' '}
                        {selectedVehicle?.engine?.name}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-[10px] text-slate-500 font-medium">
                        Aracınızı Seçin
                      </div>
                      <div className="font-bold text-slate-900">
                        Model & Motor Belirleyin
                      </div>
                    </>
                  )}
                </div>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          </div>

          {/* 3. SAĞ: Şasi Teyidi Butonu & Alışveriş Sepeti */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {/* Şasi ile Parça Doğrula (VIN) Butonu */}
            <Button
              variant="outline"
              size="md"
              onClick={onOpenChassisModal}
              leftIcon={<FileSearch className="w-4 h-4 text-primary-600" />}
              className="hidden sm:inline-flex text-xs font-semibold"
            >
              Şasi ile Doğrula
            </Button>

            {/* Sepet Butonu */}
            <button
              type="button"
              onClick={onOpenCart}
              className="flex items-center gap-2.5 px-3.5 py-2 sm:py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all cursor-pointer shadow-xs active:scale-95 group"
              aria-label="Alışveriş Sepeti"
            >
              <div className="relative">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-slate-200 group-hover:scale-105 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-primary-600 text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">
                  Sepetim
                </span>
                <span className="text-xs font-bold text-white whitespace-nowrap">
                  {cartTotal.toLocaleString('tr-TR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  TL
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* 4. MOBİL İKİNCİ SATIR: Hızlı Araç Seçici Şeridi */}
        <div className="lg:hidden pb-3 pt-0.5">
          <button
            type="button"
            onClick={onOpenVehiclePicker}
            className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
              hasVehicle
                ? 'bg-emerald-50/70 border-emerald-300 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <Car
                className={`w-4 h-4 shrink-0 ${
                  hasVehicle ? 'text-emerald-700' : 'text-slate-500'
                }`}
              />
              <span className="truncate font-semibold">
                {hasVehicle
                  ? `${selectedVehicle?.brand?.name} ${selectedVehicle?.model?.name} (${selectedVehicle?.engine?.name || ''})`
                  : 'Aracınızı Seçin (Bakım Setlerini Filtreleyin)'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 font-medium shrink-0 text-[11px]">
              <span>{hasVehicle ? 'Değiştir' : 'Seç'}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
