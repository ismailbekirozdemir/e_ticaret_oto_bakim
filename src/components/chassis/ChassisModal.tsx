import React, { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import {
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { VEHICLE_DATABASE } from '@/constants/vehicle-data';
import type { SelectedVehicle } from '@/types/vehicle';

export interface ChassisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVehicleResolved?: (vehicle: SelectedVehicle) => void;
}

export const ChassisModal: React.FC<ChassisModalProps> = ({
  isOpen,
  onClose,
  onVehicleResolved,
}) => {
  const [vin, setVin] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [note, setNote] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resolvedVehicleName, setResolvedVehicleName] = useState<string | null>(null);

  const cleanVin = vin.replace(/\s+/g, '').toUpperCase();
  const isValidVin = cleanVin.length === 17;

  // Resolve vehicle from 17-char VIN (Preserved Business Logic)
  const resolveVehicleFromVin = (vinCode: string): SelectedVehicle | null => {
    const code = vinCode.toUpperCase();

    // Check Renault (VF1)
    if (code.startsWith('VF1')) {
      const brand = VEHICLE_DATABASE.find((b) => b.id === 'renault');
      const model = brand?.models?.find((m) => m.id === 'megane-4');
      const engine = model?.engines?.find((e) => e.id === 'ren-meg4-15dci');
      if (brand && model && engine) {
        return { brand, model, year: 2018, engine };
      }
    }

    // Check Volkswagen (WVW)
    if (code.startsWith('WVW')) {
      const brand = VEHICLE_DATABASE.find((b) => b.id === 'volkswagen');
      const model = brand?.models?.find((m) => m.id === 'golf-7');
      const engine = model?.engines?.find((e) => e.id === 'vw-golf7-16tdi-115');
      if (brand && model && engine) {
        return { brand, model, year: 2017, engine };
      }
    }

    // Check Fiat (NM4 or ZFA)
    if (code.startsWith('NM4') || code.startsWith('ZFA')) {
      const brand = VEHICLE_DATABASE.find((b) => b.id === 'fiat');
      const model = brand?.models?.find((m) => m.id === 'egea');
      const engine = model?.engines?.find((e) => e.id === 'fiat-eg-13mj');
      if (brand && model && engine) {
        return { brand, model, year: 2020, engine };
      }
    }

    // Check Ford (WF0)
    if (code.startsWith('WF0')) {
      const brand = VEHICLE_DATABASE.find((b) => b.id === 'ford');
      const model = brand?.models?.find((m) => m.id === 'focus-3');
      const engine = model?.engines?.find((e) => e.id === 'ford-foc3-15tdci');
      if (brand && model && engine) {
        return { brand, model, year: 2016, engine };
      }
    }

    // Default match if 17 chars
    const brand = VEHICLE_DATABASE[0];
    const model = brand?.models?.[0];
    const engine = model?.engines?.[0];
    if (brand && model && engine) {
      return { brand, model, year: model.years[0], engine };
    }

    return null;
  };

  const handleTestVinClick = (testVin: string) => {
    setVin(testVin);
    executeVinSearch(testVin);
  };

  const executeVinSearch = (targetVin: string) => {
    setIsSubmitting(true);
    const matched = resolveVehicleFromVin(targetVin);

    setTimeout(() => {
      setIsSubmitting(false);

      if (matched && onVehicleResolved) {
        const name = `${matched.brand?.name} ${matched.model?.name} ${matched.engine?.name} (${matched.year})`;
        setResolvedVehicleName(name);

        setTimeout(() => {
          onVehicleResolved(matched);
          handleReset();

          // Smooth scroll to packages section
          setTimeout(() => {
            const el = document.getElementById('bakim-paketleri');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 150);
        }, 900);
      } else {
        setIsSuccess(true);
      }
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vin) return;

    if (isValidVin) {
      executeVinSearch(cleanVin);
    } else {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSuccess(true);
      }, 600);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setResolvedVehicleName(null);
    setVin('');
    setPhone('');
    setFullName('');
    setNote('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleReset}
      maxWidth="xl"
      title={
        <div className="flex items-center gap-3 text-text-primary">
          <div className="p-2 rounded-xl bg-primary-50 text-primary-600 border border-primary-100 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base sm:text-lg">Şasi ile Parça Doğrulama</div>
            <p className="text-xs text-text-secondary font-normal">
              17 haneli şasi (VIN) kodunuzla fabrika çıkışı parçaları eşleştirin
            </p>
          </div>
        </div>
      }
    >
      {/* 1. BAŞARILI ŞASİ EŞLEŞMESİ ONAY EKRANI */}
      {resolvedVehicleName && (
        <div className="text-center py-6 px-2 space-y-4 animate-in fade-in zoom-in-95">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Araç Eşleşti
            </span>
            <h4 className="text-lg font-bold text-text-primary mt-1">
              Katalog Kaydı Bulundu
            </h4>
            <div className="mt-2 p-3 bg-surface-muted/60 border border-border rounded-xl font-semibold text-text-primary text-sm sm:text-base">
              {resolvedVehicleName}
            </div>
          </div>
          <div className="text-xs text-text-muted flex items-center justify-center gap-1.5 animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-primary-600" />
            <span>Uyumlu periyodik bakım paketleri yükleniyor...</span>
          </div>
        </div>
      )}

      {/* 2. MANUEL İNCELEME TALEBİ ALINDI EKRANI */}
      {!resolvedVehicleName && isSuccess && (
        <div className="text-center py-6 px-2 space-y-4">
          <div className="w-14 h-14 bg-primary-50 text-primary-600 border border-primary-200 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-text-primary">
              Doğrulama Talebiniz Kaydedildi
            </h4>
            <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto mt-2 leading-relaxed">
              Şasi numaranız (<span className="font-mono font-bold text-text-primary">{cleanVin}</span>) teknik parça kataloglarımızdan kontrol edilerek en kısa sürede eşleştirilecektir.
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <Button variant="primary" onClick={handleReset}>
              Tamam
            </Button>
          </div>
        </div>
      )}

      {/* 3. ŞASİ GİRİŞ VE SORGULAMA FORMU */}
      {!resolvedVehicleName && !isSuccess && (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Ruhsat Bilgilendirme Kartı */}
          <div className="p-3.5 rounded-xl bg-surface-muted/70 border border-border flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
            <div className="text-xs text-text-secondary leading-relaxed">
              <strong className="text-text-primary">Şasi No (VIN) Nerede Yazar?</strong> Araç ruhsatınızın ön yüzünde{' '}
              <span className="font-semibold text-text-primary bg-surface px-1.5 py-0.5 rounded border border-border">
                (E) bendinde
              </span>{' '}
              yer alan 17 karakterli harf ve rakamlardan oluşan fabrika kimlik kodudur.
            </div>
          </div>

          {/* Hızlı Test Şasileri */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
              Hızlı Test İçin Örnek Şasi Numaraları:
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleTestVinClick('VF1RFB00860123456')}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-surface hover:bg-surface-muted text-text-secondary hover:text-text-primary border border-border transition-colors cursor-pointer"
              >
                VF1RFB... (Megane IV)
              </button>
              <button
                type="button"
                onClick={() => handleTestVinClick('WVWZZZAUZHP123456')}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-surface hover:bg-surface-muted text-text-secondary hover:text-text-primary border border-border transition-colors cursor-pointer"
              >
                WVWZZZ... (Golf VII)
              </button>
              <button
                type="button"
                onClick={() => handleTestVinClick('NM435600001234567')}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-surface hover:bg-surface-muted text-text-secondary hover:text-text-primary border border-border transition-colors cursor-pointer"
              >
                NM4356... (Egea)
              </button>
            </div>
          </div>

          {/* 17 Haneli VIN Girişi */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="vin-input"
                className="text-xs font-bold text-text-primary uppercase tracking-wider"
              >
                17 Haneli Şasi Numarası (VIN) *
              </label>
              <span
                className={`text-[11px] font-mono font-semibold ${
                  isValidVin
                    ? 'text-emerald-600'
                    : cleanVin.length > 0
                    ? 'text-amber-600'
                    : 'text-text-muted'
                }`}
              >
                {cleanVin.length} / 17 Karakter
                {isValidVin && ' (Uygun)'}
              </span>
            </div>
            <div className="relative">
              <input
                id="vin-input"
                type="text"
                maxLength={17}
                required
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase())}
                placeholder="Örn: VF1RFB00860123456"
                className="w-full px-4 py-3 rounded-xl border border-border font-mono text-sm tracking-wider text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 uppercase transition-all bg-surface"
              />
              <FileText className="w-4 h-4 text-text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* İletişim Bilgileri (Opsiyonel Tam Talep) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="fullname-input"
                className="block text-xs font-medium text-text-secondary"
              >
                Adınız Soyadınız (Opsiyonel)
              </label>
              <input
                id="fullname-input"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Örn: Ahmet Yılmaz"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all bg-surface"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="phone-input"
                className="block text-xs font-medium text-text-secondary"
              >
                İletişim Numarası (Opsiyonel)
              </label>
              <input
                id="phone-input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all bg-surface"
              />
            </div>
          </div>

          {/* İhtiyaç Notu */}
          <div className="space-y-1">
            <label
              htmlFor="note-input"
              className="block text-xs font-medium text-text-secondary"
            >
              Belirtmek İstediğiniz Ek Parça veya Not (Opsiyonel)
            </label>
            <textarea
              id="note-input"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: Yağ ve filtre setine ek olarak ön fren balatası da dahil edilsin."
              className="w-full px-3.5 py-2 rounded-xl border border-border text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all bg-surface resize-none"
            />
          </div>

          {/* Alt Aksiyon Butonları */}
          <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-text-muted flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-primary-600 shrink-0" />
              <span>Şasi kodu katalogdan kontrol edilir</span>
            </span>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button variant="ghost" size="md" onClick={handleReset} className="w-full sm:w-auto">
                Vazgeç
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto font-bold px-6"
              >
                {isValidVin ? 'Şasi ile Doğrula' : 'Talebi İlet'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
};
