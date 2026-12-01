import React from 'react';
import {
  Car,
  FileSearch,
  Fuel,
  Droplets,
  Layers,
  ShieldCheck,
  Search,
  Sparkles,
} from 'lucide-react';
import { HeroSection } from '@/components/home/HeroSection';
import { CompatibleProductsSection } from '@/components/catalog/CompatibleProductsSection';
import { FAQSection } from '@/components/home/FAQSection';
import { Button } from '@/components/common/Button';
import type { SelectedVehicle } from '@/types/vehicle';

export interface HomePageProps {
  selectedVehicle?: SelectedVehicle;
  onSelectVehicle: (vehicle: SelectedVehicle) => void;
  onOpenChassisModal: () => void;
  onOpenVehiclePicker?: () => void;
  onClearVehicle?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  selectedVehicle,
  onSelectVehicle,
  onOpenChassisModal,
  onOpenVehiclePicker,
  onClearVehicle,
}) => {
  const hasVehicle = Boolean(
    selectedVehicle?.brand && selectedVehicle?.model && selectedVehicle?.engine
  );

  const handleSelectVehicleWithScroll = (vehicle: SelectedVehicle) => {
    onSelectVehicle(vehicle);
    setTimeout(() => {
      const el = document.getElementById('uyumlu-urunler');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  return (
    <div className="w-full">
      {/* 1. HERO BÖLÜMÜ VE MERKEZİ ARAÇ SEÇİM SİHİRBAZI */}
      <HeroSection
        selectedVehicle={selectedVehicle}
        onSelectVehicle={handleSelectVehicleWithScroll}
        onOpenChassisModal={onOpenChassisModal}
        onClearVehicle={onClearVehicle}
      />

      {/* 2. ANA SAYFA GÖVDESİ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
        {/* A. ARAÇ SEÇİLDİYSE: GERÇEK KNT KATALOĞUNDAN UYUMLU PARÇALAR */}
        {hasVehicle && selectedVehicle ? (
          <div className="space-y-10">
            {/* Gerçek KNT Kataloğundan Bu Araca Uyumlu Doğrulanmış Filtreler */}
            <CompatibleProductsSection vehicle={selectedVehicle} />

            {/* Seçili Aracın Teknik Sıvı ve Kapasite Bilgi Şeridi */}
            <div className="p-6 rounded-2xl bg-surface border border-border shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Katalog Teknik Sıvı & Filtre Verileri
                </span>
                <span className="text-xs text-text-muted font-mono">
                  {selectedVehicle.brand?.name} {selectedVehicle.model?.name}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-surface-muted/50 border border-border">
                  <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1">
                    <Fuel className="w-3.5 h-3.5 text-primary-600" />
                    <span>Motor & Yakıt</span>
                  </div>
                  <div className="font-bold text-text-primary text-sm">
                    {selectedVehicle.engine?.name}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    Motor Kodu: <strong className="font-mono text-text-secondary">{selectedVehicle.engine?.engineCode || 'OEM Standart'}</strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-muted/50 border border-border">
                  <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1">
                    <Droplets className="w-3.5 h-3.5 text-sky-600" />
                    <span>Önerilen Yağ Viskozitesi</span>
                  </div>
                  <div className="font-bold text-text-primary text-sm">
                    {selectedVehicle.engine?.oilViscosity || '5W-30 Tam Sentetik'}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    Karter Dolum Hacmi: <strong className="text-text-secondary">{selectedVehicle.engine?.oilCapacity || '4.5 Litre'}</strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-muted/50 border border-border">
                  <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1">
                    <Layers className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Uyumlu Filtre Grubu</span>
                  </div>
                  <div className="font-bold text-text-primary text-sm">
                    KNT Doğrulanmış Filtreler
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    Hava, Yağ, Polen ve Yakıt Filtresi
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-muted/60 border border-border">
                  <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1">
                    <Fuel className="w-3.5 h-3.5 text-primary-600" />
                    <span>Yakıt & Güç</span>
                  </div>
                  <div className="font-bold text-text-primary text-sm">
                    {selectedVehicle.engine?.fuelType === 'diesel'
                      ? 'Dizel'
                      : selectedVehicle.engine?.fuelType === 'gasoline'
                      ? 'Benzin'
                      : 'Standart'}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    {selectedVehicle.engine?.powerHp ? `${selectedVehicle.engine.powerHp} HP Güç` : 'Katalog Kaydı'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* B. HENÜZ ARAÇ SEÇİLMEDİYSE: KATALOG REHBERİ */
          <div id="uyumlu-urunler" className="scroll-mt-24">
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-surface via-surface to-surface-muted/40 border border-border shadow-xs text-center space-y-6 max-w-3xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-primary-50 text-primary-600 border border-primary-100 flex items-center justify-center mx-auto shadow-xs">
                <Car className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-muted text-text-muted text-xs font-semibold border border-border">
                  <Sparkles className="w-3.5 h-3.5 text-primary-600" />
                  <span>KNT Gerçek Katalog Deneyimi</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                  Uyumlu Filtreleri Görmek İçin Aracınızı Seçin
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
                  Supabase veritabanında yer alan 96 marka, 1.255 model ve 8.173 araç varyantı arasından aracınızı seçerek doğrudan eşleşen orijinal KNT hava, yağ, yakıt ve kabin filtrelerini görüntüleyin.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    if (onOpenVehiclePicker) {
                      onOpenVehiclePicker();
                    } else {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  leftIcon={<Search className="w-4 h-4" />}
                  className="w-full sm:w-auto font-bold px-6 py-2.5"
                >
                  Araç Seçim Sihirbazını Aç
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  onClick={onOpenChassisModal}
                  leftIcon={<FileSearch className="w-4 h-4 text-primary-600" />}
                  className="w-full sm:w-auto font-semibold px-6 py-2.5"
                >
                  Şasi Numarası ile Sorgula
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* C. 3 ADIMDA DOĞRU PARÇA SEÇİMİ (HOW IT WORKS) */}
        <div id="nasil-calisir" className="scroll-mt-24 space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-xs font-bold text-primary-600 uppercase tracking-wider">
              Nasıl Çalışır?
            </span>
            <h2 className="text-2xl font-bold text-text-primary mt-1">
              3 Kolay Adımda Doğru Parça Seçimi
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-surface border border-border shadow-xs hover:border-border-strong hover:shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-surface-muted text-text-primary flex items-center justify-center font-bold text-lg mb-4">
                1
              </div>
              <h3 className="font-bold text-text-primary text-base mb-2">
                Aracınızı veya Şasinizi Belirleyin
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Marka, model, motor seçimi yapın ya da ruhsatınızdaki 17 haneli şasi numaranızla fitment kontrolü sağlayın.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border shadow-xs hover:border-border-strong hover:shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-lg mb-4">
                2
              </div>
              <h3 className="font-bold text-text-primary text-base mb-2">
                Uyumlu KNT Filtrelerini İnceleyin
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Aracınızın üretim yılı ve motor koduna göre doğrulanmış hava, yağ, polen ve yakıt filtrelerini tek ekranda listeleyin.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border shadow-xs hover:border-border-strong hover:shadow-sm transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-4">
                3
              </div>
              <h3 className="font-bold text-text-primary text-base mb-2">
                Güvenle Siparişinizi Tamamlayın
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                İhtiyacınız olan orijinal parça ve filtreleri sepetinize ekleyerek siparişinizi güvenle oluşturun.
              </p>
            </div>
          </div>
        </div>

        {/* D. ŞASİ İLE PARÇA DOĞRULAMA BİLGİ ALANI */}
        <div id="sasi-sorgula" className="scroll-mt-24 rounded-2xl bg-surface border border-border p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Alternatif Arama Yöntemi
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-text-primary">
              Şasi Numarası ile Araç ve Parça Kontrolü
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary max-w-xl">
              Ruhsatınızdaki 17 haneli şasi numarasını girerek katalogdan aracınızın üretim detaylarını kontrol edebilirsiniz.
            </p>
          </div>

          <Button
            variant="outline"
            size="lg"
            onClick={onOpenChassisModal}
            leftIcon={<FileSearch className="w-5 h-5 text-primary-600" />}
            className="shrink-0 text-sm font-bold px-6 py-3"
          >
            Şasi ile Sorgula
          </Button>
        </div>
      </div>

      {/* 3. SIK SORULAN SORULAR & GÜVEN AKORDİYONU */}
      <FAQSection />
    </div>
  );
};
