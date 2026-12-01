import React, { useState, useEffect, useId, useMemo } from 'react';
import {
  Car,
  ShieldCheck,
  Search,
  RotateCcw,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  ArrowRight,
  Gauge,
  SlidersHorizontal,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  fetchCatalogBrands,
  fetchCatalogModels,
  fetchCatalogYears,
  fetchCatalogEngines,
} from '@/services/catalogService';
import type {
  SelectedVehicle,
  VehicleBrand,
  VehicleModel,
  VehicleEngine,
} from '@/types/vehicle';

export interface VehicleSelectorProps {
  onSelectVehicle: (vehicle: SelectedVehicle) => void;
  onOpenChassisModal?: () => void;
  selectedVehicle?: SelectedVehicle;
  className?: string;
  variant?: 'hero' | 'compact';
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
  onSelectVehicle,
  onOpenChassisModal,
  selectedVehicle,
  className = '',
  variant = 'hero',
}) => {
  const brandSelectId = useId();
  const modelSelectId = useId();
  const yearSelectId = useId();
  const engineSelectId = useId();

  // Active Tab: 'wizard' (4-step selection) or 'chassis' (VIN search)
  const [activeTab, setActiveTab] = useState<'wizard' | 'chassis'>('wizard');

  // Form states initialized with incoming selectedVehicle if present
  const [selectedBrandId, setSelectedBrandId] = useState<string>(
    selectedVehicle?.brand?.id || ''
  );
  const [selectedModelId, setSelectedModelId] = useState<string>(
    selectedVehicle?.model?.id || ''
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    selectedVehicle?.year ? String(selectedVehicle.year) : ''
  );
  const [selectedEngineId, setSelectedEngineId] = useState<string>(
    selectedVehicle?.engine?.id || ''
  );

  // Dynamic Catalog States
  const [brands, setBrands] = useState<VehicleBrand[]>([]);
  const [models, setModels] = useState<VehicleModel[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [engines, setEngines] = useState<VehicleEngine[]>([]);

  // Loading States
  const [isLoadingBrands, setIsLoadingBrands] = useState<boolean>(true);
  const [isLoadingModels, setIsLoadingModels] = useState<boolean>(false);
  const [isLoadingYears, setIsLoadingYears] = useState<boolean>(false);
  const [isLoadingEngines, setIsLoadingEngines] = useState<boolean>(false);

  // Sync if selectedVehicle prop changes externally
  const [prevVehicle, setPrevVehicle] = useState(selectedVehicle);
  if (selectedVehicle !== prevVehicle) {
    setPrevVehicle(selectedVehicle);
    if (selectedVehicle?.brand?.id) {
      setSelectedBrandId(selectedVehicle.brand.id);
      setSelectedModelId(selectedVehicle.model?.id || '');
      setSelectedYear(selectedVehicle.year ? String(selectedVehicle.year) : '');
      setSelectedEngineId(selectedVehicle.engine?.id || '');
    }
  }

  // 1. Initial Load: Fetch Brands
  useEffect(() => {
    let isMounted = true;
    fetchCatalogBrands()
      .then((data) => {
        if (isMounted) {
          setBrands(data);
          setIsLoadingBrands(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleSelector] Failed to load catalog brands:', err);
        if (isMounted) setIsLoadingBrands(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Cascade: Fetch Models when Brand changes
  useEffect(() => {
    if (!selectedBrandId) return;

    let isMounted = true;
    setIsLoadingModels(true);
    fetchCatalogModels(selectedBrandId)
      .then((data) => {
        if (isMounted) {
          setModels(data);
          setIsLoadingModels(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleSelector] Failed to load catalog models:', err);
        if (isMounted) setIsLoadingModels(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedBrandId]);

  // 3. Cascade: Fetch Years when Model changes
  useEffect(() => {
    if (!selectedModelId) return;

    let isMounted = true;
    setIsLoadingYears(true);
    const modelObj = models.find((m) => m.id === selectedModelId);
    fetchCatalogYears(selectedModelId, modelObj)
      .then((data) => {
        if (isMounted) {
          setYears(data);
          setIsLoadingYears(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleSelector] Failed to load catalog years:', err);
        if (isMounted) setIsLoadingYears(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedModelId, models]);

  // 4. Cascade: Fetch Engines when Year or Model changes
  useEffect(() => {
    if (!selectedModelId || !selectedYear) return;

    let isMounted = true;
    setIsLoadingEngines(true);
    fetchCatalogEngines(selectedModelId, Number(selectedYear))
      .then((data) => {
        if (isMounted) {
          setEngines(data);
          setIsLoadingEngines(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleSelector] Failed to load catalog engines:', err);
        if (isMounted) setIsLoadingEngines(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedModelId, selectedYear]);

  // Chassis Quick Search state
  const [quickVin, setQuickVin] = useState('');

  // 1. Current Brand Object
  const currentBrand: VehicleBrand | undefined = useMemo(() => {
    return brands.find((b) => b.id === selectedBrandId) || selectedVehicle?.brand;
  }, [brands, selectedBrandId, selectedVehicle]);

  // 2. Current Model Object
  const currentModel: VehicleModel | undefined = useMemo(() => {
    return models.find((m) => m.id === selectedModelId) || selectedVehicle?.model;
  }, [models, selectedModelId, selectedVehicle]);

  // 3. Current Engine Object
  const currentEngine: VehicleEngine | undefined = useMemo(() => {
    return engines.find((e) => e.id === selectedEngineId) || selectedVehicle?.engine;
  }, [engines, selectedEngineId, selectedVehicle]);

  // Handlers for sequential change and cascading reset
  const handleBrandChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const brandId = e.target.value;
    setSelectedBrandId(brandId);
    setSelectedModelId('');
    setSelectedYear('');
    setSelectedEngineId('');
    setModels([]);
    setYears([]);
    setEngines([]);
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const modelId = e.target.value;
    setSelectedModelId(modelId);
    setSelectedYear('');
    setSelectedEngineId('');
    setYears([]);
    setEngines([]);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const yearVal = e.target.value;
    setSelectedYear(yearVal);
    setSelectedEngineId('');
    setEngines([]);
  };

  const handleEngineChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEngineId(e.target.value);
  };

  const handleReset = () => {
    setSelectedBrandId('');
    setSelectedModelId('');
    setSelectedYear('');
    setSelectedEngineId('');
    setModels([]);
    setYears([]);
    setEngines([]);
  };

  // Validation: All 4 fields must be selected
  const isReadyToSearch = Boolean(
    currentBrand && currentModel && selectedYear && currentEngine
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isReadyToSearch || !currentBrand || !currentModel || !currentEngine) return;

    const payload: SelectedVehicle = {
      brand: currentBrand,
      model: currentModel,
      year: Number(selectedYear),
      engine: currentEngine,
      vehicleId: currentEngine.id, // REAL SUPABASE VEHICLE UUID
    };

    onSelectVehicle(payload);
  };

  const handleQuickVinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onOpenChassisModal) {
      onOpenChassisModal();
    }
  };

  return (
    <div
      className={`bg-surface rounded-2xl shadow-xl shadow-slate-900/5 border border-border overflow-hidden transition-all duration-200 ${className}`}
    >
      {/* SEKMELER: ARAÇ SEÇİMİ VEYA ŞASİ SORGULAMA */}
      <div className="flex border-b border-border bg-surface-muted/60 p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('wizard')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'wizard'
              ? 'bg-surface text-text-primary shadow-xs border border-border font-bold'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface/50 border border-transparent'
          }`}
          aria-selected={activeTab === 'wizard'}
          role="tab"
        >
          <Car
            className={`w-4 h-4 transition-colors ${
              activeTab === 'wizard' ? 'text-primary-600' : 'text-text-muted'
            }`}
          />
          <span>Katalogdan Araç Seç</span>
          <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-200/60">
            Adım Adım
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('chassis')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'chassis'
              ? 'bg-surface text-text-primary shadow-xs border border-border font-bold'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface/50 border border-transparent'
          }`}
          aria-selected={activeTab === 'chassis'}
          role="tab"
        >
          <ShieldCheck
            className={`w-4 h-4 transition-colors ${
              activeTab === 'chassis' ? 'text-primary-600' : 'text-text-muted'
            }`}
          />
          <span>Şasi Numarası (VIN) İle Bul</span>
          <span className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface text-text-secondary border border-border">
            17 Haneli
          </span>
        </button>
      </div>

      {/* TAB 1: 4 AŞAMALI ARAÇ SEÇİMİ FORMU */}
      {activeTab === 'wizard' && (
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-6">
          {/* Üst Bilgi Satırı & Sıfırlama */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-primary tracking-wide flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-primary-600" />
                Araç Parametreleri
              </span>
              <span className="text-border-strong">/</span>
              <span className="text-xs text-text-muted">
                Doğru parçalar için 4 adımı sırasıyla tamamlayın
              </span>
            </div>

            {selectedBrandId && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-text-muted hover:text-text-primary flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-surface-muted transition-colors cursor-pointer"
                title="Seçimleri Temizle"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            )}
          </div>

          {/* 4 AŞAMALI SEÇİM GRID'İ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {/* 1. MARKA SEÇİMİ */}
            <div className="space-y-1.5">
              <label
                htmlFor={brandSelectId}
                className="flex items-center justify-between text-[11px] font-bold text-text-secondary uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-primary-600 text-white text-[10px] flex items-center justify-center font-bold">
                    1
                  </span>
                  <span>Marka</span>
                  {isLoadingBrands && (
                    <Loader2 className="w-3 h-3 text-primary-600 animate-spin" />
                  )}
                </span>
                {currentBrand && !isLoadingBrands && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
              </label>

              <div className="relative">
                <select
                  id={brandSelectId}
                  value={selectedBrandId}
                  disabled={isLoadingBrands}
                  onChange={handleBrandChange}
                  className={`w-full appearance-none px-3.5 py-3 rounded-xl border text-sm font-medium transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 pr-9 ${
                    selectedBrandId
                      ? 'border-border-strong bg-surface text-text-primary font-bold shadow-xs'
                      : 'border-border bg-surface-muted/40 text-text-secondary hover:border-border-strong'
                  }`}
                >
                  <option value="">
                    {isLoadingBrands ? 'Markalar Yükleniyor...' : '1. Marka Seçiniz'}
                  </option>
                  {brands.some((b) => b.isPopular) ? (
                    <>
                      <optgroup label="Popüler Markalar">
                        {brands
                          .filter((b) => b.isPopular)
                          .map((brand) => (
                            <option key={brand.id} value={brand.id}>
                              {brand.name}
                            </option>
                          ))}
                      </optgroup>
                      <optgroup label="Tüm Markalar (A-Z)">
                        {brands
                          .filter((b) => !b.isPopular)
                          .map((brand) => (
                            <option key={brand.id} value={brand.id}>
                              {brand.name}
                            </option>
                          ))}
                      </optgroup>
                    </>
                  ) : (
                    brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* 2. MODEL SEÇİMİ */}
            <div className="space-y-1.5">
              <label
                htmlFor={modelSelectId}
                className="flex items-center justify-between text-[11px] font-bold text-text-secondary uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                      selectedBrandId
                        ? 'bg-primary-600 text-white'
                        : 'bg-surface-muted text-text-muted border border-border'
                    }`}
                  >
                    2
                  </span>
                  <span>Model</span>
                  {isLoadingModels && (
                    <Loader2 className="w-3 h-3 text-primary-600 animate-spin" />
                  )}
                </span>
                {currentModel && !isLoadingModels && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
              </label>

              <div className="relative">
                <select
                  id={modelSelectId}
                  value={selectedModelId}
                  disabled={!selectedBrandId || isLoadingModels}
                  onChange={handleModelChange}
                  className={`w-full appearance-none px-3.5 py-3 rounded-xl border text-sm font-medium transition-all duration-200 pr-9 ${
                    !selectedBrandId || isLoadingModels
                      ? 'border-border-subtle bg-surface-muted text-text-muted cursor-not-allowed opacity-60'
                      : selectedModelId
                      ? 'border-border-strong bg-surface text-text-primary font-bold shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600'
                      : 'border-border bg-surface-muted/40 text-text-secondary hover:border-border-strong cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600'
                  }`}
                >
                  <option value="">
                    {!selectedBrandId
                      ? 'Önce Marka Seçiniz'
                      : isLoadingModels
                      ? 'Modeller Yükleniyor...'
                      : '2. Model Seçiniz'}
                  </option>
                  {models.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* 3. MODEL YILI SEÇİMİ */}
            <div className="space-y-1.5">
              <label
                htmlFor={yearSelectId}
                className="flex items-center justify-between text-[11px] font-bold text-text-secondary uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                      selectedModelId
                        ? 'bg-primary-600 text-white'
                        : 'bg-surface-muted text-text-muted border border-border'
                    }`}
                  >
                    3
                  </span>
                  <span>Model Yılı</span>
                  {isLoadingYears && (
                    <Loader2 className="w-3 h-3 text-primary-600 animate-spin" />
                  )}
                </span>
                {selectedYear && !isLoadingYears && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
              </label>

              <div className="relative">
                <select
                  id={yearSelectId}
                  value={selectedYear}
                  disabled={!selectedModelId || isLoadingYears}
                  onChange={handleYearChange}
                  className={`w-full appearance-none px-3.5 py-3 rounded-xl border text-sm font-medium transition-all duration-200 pr-9 ${
                    !selectedModelId || isLoadingYears
                      ? 'border-border-subtle bg-surface-muted text-text-muted cursor-not-allowed opacity-60'
                      : selectedYear
                      ? 'border-border-strong bg-surface text-text-primary font-bold shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600'
                      : 'border-border bg-surface-muted/40 text-text-secondary hover:border-border-strong cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600'
                  }`}
                >
                  <option value="">
                    {!selectedModelId
                      ? 'Önce Model Seçiniz'
                      : isLoadingYears
                      ? 'Yıllar Yükleniyor...'
                      : '3. Model Yılı Seçiniz'}
                  </option>
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr} Üretim Yılı
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* 4. MOTOR / YAKIT TİPİ SEÇİMİ */}
            <div className="space-y-1.5">
              <label
                htmlFor={engineSelectId}
                className="flex items-center justify-between text-[11px] font-bold text-text-secondary uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                      selectedYear
                        ? 'bg-primary-600 text-white'
                        : 'bg-surface-muted text-text-muted border border-border'
                    }`}
                  >
                    4
                  </span>
                  <span>Motor Tipi</span>
                  {isLoadingEngines && (
                    <Loader2 className="w-3 h-3 text-primary-600 animate-spin" />
                  )}
                </span>
                {currentEngine && !isLoadingEngines && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
              </label>

              <div className="relative">
                <select
                  id={engineSelectId}
                  value={selectedEngineId}
                  disabled={!selectedYear || isLoadingEngines}
                  onChange={handleEngineChange}
                  className={`w-full appearance-none px-3.5 py-3 rounded-xl border text-sm font-medium transition-all duration-200 pr-9 ${
                    !selectedYear || isLoadingEngines
                      ? 'border-border-subtle bg-surface-muted text-text-muted cursor-not-allowed opacity-60'
                      : selectedEngineId
                      ? 'border-border-strong bg-surface text-text-primary font-bold shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600'
                      : 'border-border bg-surface-muted/40 text-text-secondary hover:border-border-strong cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600'
                  }`}
                >
                  <option value="">
                    {!selectedYear
                      ? 'Önce Yıl Seçiniz'
                      : isLoadingEngines
                      ? 'Motorlar Yükleniyor...'
                      : '4. Motor / Yakıt Seçiniz'}
                  </option>
                  {engines.map((engine) => (
                    <option key={engine.id} value={engine.id}>
                      {engine.name} {engine.engineCode ? `[${engine.engineCode}]` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* MOTOR TEKNİK DETAY KARTI (EĞER MOTOR SEÇİLDİYSE) */}
          {currentEngine && (
            <div className="p-4 rounded-xl bg-surface-muted/70 border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 border border-primary-200/60 flex items-center justify-center shrink-0">
                  <Gauge className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-text-primary">
                    {currentBrand?.name} {currentModel?.name} · {selectedYear} ·{' '}
                    {currentEngine.name}
                  </div>
                  <div className="text-text-secondary text-[11px] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      Motor Kodu: <strong className="font-mono text-text-primary">{currentEngine.engineCode || 'Standart'}</strong>
                    </span>
                    {currentEngine.oilCapacity && (
                      <>
                        <span className="text-border-strong">•</span>
                        <span>
                          Yağ Kapasitesi: <strong className="text-text-primary">{currentEngine.oilCapacity}</strong>
                        </span>
                      </>
                    )}
                    {currentEngine.oilViscosity && (
                      <>
                        <span className="text-border-strong">•</span>
                        <span>
                          Önerilen Yağ: <strong className="text-text-primary">{currentEngine.oilViscosity}</strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-medium text-text-secondary bg-surface border border-border px-2.5 py-1 rounded-md inline-flex items-center gap-1 shrink-0">
                Katalog Verisi Mevcut
              </span>
            </div>
          )}

          {/* ALT AKSİYON BARI: 'BAKIM SETİNİ BUL' BUTONU & BİLGİLENDİRME */}
          <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <ShieldCheck className="w-4 h-4 text-primary-600 shrink-0" />
              <span>
                {isReadyToSearch
                  ? 'Tüm seçimler tamamlandı. Bakım paketlerini inceleyebilirsiniz.'
                  : 'Uyumlu bakım paketlerini listelemek için lütfen 4 adımı tamamlayın.'}
              </span>
            </div>

            <div className="w-full sm:w-auto flex items-center gap-2">
              <Button
                type="submit"
                variant="primary"
                size={variant === 'hero' ? 'lg' : 'md'}
                disabled={!isReadyToSearch}
                leftIcon={<Search className="w-4 h-4" />}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full sm:w-auto px-8 font-bold"
              >
                Bakım Setini Bul
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: ŞASİ NUMARASI (VIN) İLE HIZLI SORGULAMA KARTI */}
      {activeTab === 'chassis' && (
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4 text-primary-600" />
                <span>Teknik Fabrika Doğrulaması</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-text-primary">
                Ruhsatınızdaki 17 Haneli Şasi Numarası ile Sorgulayın
              </h3>
              <p className="text-xs text-text-secondary max-w-lg mt-0.5">
                Ruhsatın (E) bendinde yer alan 17 haneli şasi numaranızla motor ve model kodunuzu fabrika veritabanımızdan doğrulayın.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onOpenChassisModal}
              leftIcon={<ShieldCheck className="w-4 h-4" />}
              className="shrink-0 font-bold whitespace-nowrap"
            >
              Şasi Doğrulama Formu
            </Button>
          </div>

          <form onSubmit={handleQuickVinSubmit} className="pt-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  maxLength={17}
                  value={quickVin}
                  onChange={(e) => setQuickVin(e.target.value.toUpperCase())}
                  placeholder="17 Haneli Şasi No (Örn: VF1RFB00860123456)"
                  className="w-full px-4 py-3 rounded-xl border border-border font-mono text-sm tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all bg-surface"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted font-mono font-semibold">
                  {quickVin.replace(/\s+/g, '').length}/17
                </span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="px-6 font-bold whitespace-nowrap"
                leftIcon={<Search className="w-4 h-4" />}
              >
                Sorgula
              </Button>
            </div>
          </form>

          <div className="p-3.5 rounded-xl bg-surface-muted/60 border border-border flex items-center justify-between text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-text-muted shrink-0" />
              <span>
                Şasi numarası araç ruhsatının ön yüzündeki <strong>(E) kodunda</strong> yer almaktadır.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('wizard')}
              className="text-xs font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
            >
              ← Katalog Seçimine Dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
