import React from 'react';
import {
  Car,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { VehicleSelector } from '@/components/vehicle/VehicleSelector';
import type { SelectedVehicle } from '@/types/vehicle';

export interface HeroSectionProps {
  selectedVehicle?: SelectedVehicle;
  onSelectVehicle: (vehicle: SelectedVehicle) => void;
  onOpenChassisModal: () => void;
  onClearVehicle?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedVehicle,
  onSelectVehicle,
  onOpenChassisModal,
  onClearVehicle,
}) => {
  const hasVehicle = Boolean(selectedVehicle?.brand && selectedVehicle?.model);

  return (
    <section className="relative bg-gradient-to-b from-surface via-surface-muted/30 to-surface text-text-primary pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-16 border-b border-border overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HERO BAŞLIK & AÇIKLAMA */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-text-secondary shadow-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-primary-600" />
            <span>Katalogdan Araç ve Bakım Seçimi</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-text-primary leading-[1.15]">
            Aracınıza Uygun Periyodik Bakım Setleri
          </h1>

          <p className="text-sm sm:text-base text-text-secondary max-w-2xl mx-auto font-normal leading-relaxed">
            Marka, model ve motor seçimi yaparak katalogdaki filtre ve motor yağı paketlerini listeleyin.
          </p>
        </div>

        {/* EĞER BİR ARAÇ SEÇİLMİŞSE: AKTİF SEÇİM BİLGİ KARTI */}
        {hasVehicle && selectedVehicle?.brand && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-surface border border-border shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 border border-primary-100 flex items-center justify-center shrink-0">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  Seçili Araç
                </div>
                <div className="text-base sm:text-lg font-bold text-text-primary mt-0.5">
                  {selectedVehicle.brand.name} {selectedVehicle.model?.name}{' '}
                  {selectedVehicle.year && `(${selectedVehicle.year})`} ·{' '}
                  <span className="text-primary-600 font-semibold">
                    {selectedVehicle.engine?.name}
                  </span>
                </div>
              </div>
            </div>

            {onClearVehicle && (
              <button
                type="button"
                onClick={onClearVehicle}
                className="text-xs font-semibold text-text-secondary hover:text-text-primary flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-muted border border-border transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Farklı Araç Seç</span>
              </button>
            )}
          </div>
        )}

        {/* MERKEZDEKİ ARAÇ SEÇİM SİHİRBAZI (VEHICLE SELECTOR) */}
        <div className="max-w-4xl mx-auto">
          <VehicleSelector
            onSelectVehicle={onSelectVehicle}
            onOpenChassisModal={onOpenChassisModal}
            selectedVehicle={selectedVehicle}
            variant="hero"
          />
        </div>
      </div>
    </section>
  );
};
