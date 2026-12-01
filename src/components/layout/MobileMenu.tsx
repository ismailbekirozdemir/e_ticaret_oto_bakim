import React, { useEffect } from 'react';
import {
  X,
  Car,
  FileSearch,
  ChevronRight,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { SITE_CONFIG } from '@/constants/branding';
import { Button } from '@/components/common/Button';
import type { SelectedVehicle } from '@/types/vehicle';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  selectedVehicle?: SelectedVehicle;
  onOpenVehiclePicker: () => void;
  onOpenChassisModal: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  onClose,
  selectedVehicle,
  onOpenVehiclePicker,
  onOpenChassisModal,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const hasVehicle = Boolean(selectedVehicle?.brand && selectedVehicle?.model);

  const handleNavClick = (href: string) => {
    onClose();
    setTimeout(() => {
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
      {/* 1. Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 2. Slide-Over Panel */}
      <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white text-slate-900 shadow-2xl flex flex-col z-10 border-r border-slate-200 animate-in slide-in-from-left duration-200">
        {/* Üst Bar: Logo & Kapat */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold">
              <SlidersHorizontal className="w-4 h-4 text-primary-400" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                {SITE_CONFIG.brandName}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {SITE_CONFIG.tagline}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Kaydırılabilir İçerik */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* A. Öncelikli Aksiyon 1: Araç Seçimi */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2.5">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>{hasVehicle ? 'Seçili Aracınız' : 'Aracınızı Belirleyin'}</span>
              {hasVehicle && (
                <span className="text-emerald-700 font-semibold flex items-center gap-1 text-[10px]">
                  <CheckCircle2 className="w-3 h-3" />
                  Uyumlu
                </span>
              )}
            </div>

            {hasVehicle ? (
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  {selectedVehicle?.brand?.name} {selectedVehicle?.model?.name}{' '}
                  {selectedVehicle?.engine?.name}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  leftIcon={<Car className="w-4 h-4 text-primary-600" />}
                  onClick={() => {
                    onClose();
                    onOpenVehiclePicker();
                  }}
                  className="text-xs"
                >
                  Aracı Değiştir
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="sm"
                fullWidth
                leftIcon={<Car className="w-4 h-4" />}
                onClick={() => {
                  onClose();
                  onOpenVehiclePicker();
                }}
                className="text-xs font-semibold"
              >
                Araç Seç (Bakım Setlerini Gör)
              </Button>
            )}
          </div>

          {/* B. Öncelikli Aksiyon 2: Şasi ile Doğrulama */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenChassisModal();
            }}
            className="w-full p-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-left transition-colors flex items-center justify-between gap-3 cursor-pointer group shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                <FileSearch className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Şasi ile Parça Doğrula
                </div>
                <div className="text-[10px] text-slate-500">
                  17 haneli VIN ile sıfır hata eşleşmesi
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors shrink-0" />
          </button>

          {/* C. Sayfa İçi Gerçek Bölümler */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
              Sayfa Bölümleri
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('#bakim-paketleri')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition-colors text-left cursor-pointer"
            >
              <span>Periyodik Bakım Setleri</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('#nasil-calisir')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition-colors text-left cursor-pointer"
            >
              <span>3 Adımda Nasıl Çalışır?</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('#sss')}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition-colors text-left cursor-pointer"
            >
              <span>Sıkça Sorulan Sorular</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

          {/* D. Araç ve Filtre Bilgisi */}
          <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
            <div className="flex items-center gap-2">
              <Car className="w-3.5 h-3.5 text-primary-600 shrink-0" />
              <span>Aracınızın motor koduna göre listelenen paketler</span>
            </div>
            <div className="flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>17 haneli şasi (VIN) numarası ile katalog teyidi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
