import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import {
  Car,
  ChevronRight,
  Check,
  RotateCcw,
  ArrowRight,
  SlidersHorizontal,
  Search,
  Loader2,
} from 'lucide-react';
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

export interface VehicleQuickPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentVehicle?: SelectedVehicle;
  onSelectVehicle: (vehicle: SelectedVehicle) => void;
}

export const VehicleQuickPickerModal: React.FC<VehicleQuickPickerModalProps> = ({
  isOpen,
  onClose,
  currentVehicle,
  onSelectVehicle,
}) => {
  const [selectedBrand, setSelectedBrand] = useState<VehicleBrand | undefined>(
    currentVehicle?.brand
  );
  const [selectedModel, setSelectedModel] = useState<VehicleModel | undefined>(
    currentVehicle?.model
  );
  const [selectedYear, setSelectedYear] = useState<number | undefined>(
    currentVehicle?.year
  );
  const [selectedEngine, setSelectedEngine] = useState<VehicleEngine | undefined>(
    currentVehicle?.engine
  );

  // Dynamic Catalog Datasets
  const [brands, setBrands] = useState<VehicleBrand[]>([]);
  const [models, setModels] = useState<VehicleModel[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [engines, setEngines] = useState<VehicleEngine[]>([]);

  // Loading States
  const [isLoadingBrands, setIsLoadingBrands] = useState<boolean>(false);
  const [isLoadingModels, setIsLoadingModels] = useState<boolean>(false);
  const [isLoadingYears, setIsLoadingYears] = useState<boolean>(false);
  const [isLoadingEngines, setIsLoadingEngines] = useState<boolean>(false);

  // Search filter for brands
  const [brandSearch, setBrandSearch] = useState('');

  // Sync state whenever modal opens or currentVehicle changes
  const [prevVehicle, setPrevVehicle] = useState(currentVehicle);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen || currentVehicle !== prevVehicle) {
    setPrevIsOpen(isOpen);
    setPrevVehicle(currentVehicle);
    if (isOpen) {
      setSelectedBrand(currentVehicle?.brand);
      setSelectedModel(currentVehicle?.model);
      setSelectedYear(currentVehicle?.year);
      setSelectedEngine(currentVehicle?.engine);
      setBrandSearch('');
    }
  }

  // 1. Fetch Brands when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    setIsLoadingBrands(true);
    fetchCatalogBrands()
      .then((data) => {
        if (isMounted) {
          setBrands(data);
          setIsLoadingBrands(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleQuickPickerModal] Failed to load brands:', err);
        if (isMounted) setIsLoadingBrands(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  // 2. Fetch Models when selectedBrand changes
  useEffect(() => {
    if (!isOpen || !selectedBrand?.id) return;

    let isMounted = true;
    setIsLoadingModels(true);
    fetchCatalogModels(selectedBrand.id)
      .then((data) => {
        if (isMounted) {
          setModels(data);
          setIsLoadingModels(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleQuickPickerModal] Failed to load models:', err);
        if (isMounted) setIsLoadingModels(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedBrand?.id]);

  // 3. Fetch Years when selectedModel changes
  useEffect(() => {
    if (!isOpen || !selectedModel?.id) return;

    let isMounted = true;
    setIsLoadingYears(true);
    fetchCatalogYears(selectedModel.id, selectedModel)
      .then((data) => {
        if (isMounted) {
          setYears(data);
          setIsLoadingYears(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleQuickPickerModal] Failed to load years:', err);
        if (isMounted) setIsLoadingYears(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedModel?.id, selectedModel]);

  // 4. Fetch Engines when selectedModel & selectedYear changes
  useEffect(() => {
    if (!isOpen || !selectedModel?.id || !selectedYear) return;

    let isMounted = true;
    setIsLoadingEngines(true);
    fetchCatalogEngines(selectedModel.id, selectedYear)
      .then((data) => {
        if (isMounted) {
          setEngines(data);
          setIsLoadingEngines(false);
        }
      })
      .catch((err) => {
        console.error('[VehicleQuickPickerModal] Failed to load engines:', err);
        if (isMounted) setIsLoadingEngines(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, selectedModel?.id, selectedYear]);

  // Filtered brands based on search input
  const filteredBrands = useMemo(() => {
    if (!brandSearch.trim()) return brands;
    const term = brandSearch.toLowerCase().trim();
    return brands.filter((b) => b.name.toLowerCase().includes(term));
  }, [brands, brandSearch]);

  const handleBrandSelect = (brand: VehicleBrand) => {
    setSelectedBrand(brand);
    setSelectedModel(undefined);
    setSelectedYear(undefined);
    setSelectedEngine(undefined);
    setModels([]);
    setYears([]);
    setEngines([]);
  };

  const handleModelSelect = (model: VehicleModel) => {
    setSelectedModel(model);
    setSelectedYear(undefined);
    setSelectedEngine(undefined);
    setYears([]);
    setEngines([]);
  };

  const handleYearSelect = (year: number) => {
    setSelectedYear(year);
    setSelectedEngine(undefined);
    setEngines([]);
  };

  const handleEngineSelect = (engine: VehicleEngine) => {
    setSelectedEngine(engine);
  };

  const handleSave = () => {
    if (selectedBrand && selectedModel && selectedYear && selectedEngine) {
      onSelectVehicle({
        brand: selectedBrand,
        model: selectedModel,
        year: selectedYear,
        engine: selectedEngine,
        vehicleId: selectedEngine.id,
      });
      onClose();
    }
  };

  const handleReset = () => {
    setSelectedBrand(undefined);
    setSelectedModel(undefined);
    setSelectedYear(undefined);
    setSelectedEngine(undefined);
    setModels([]);
    setYears([]);
    setEngines([]);
    setBrandSearch('');
  };

  const isComplete = Boolean(
    selectedBrand && selectedModel && selectedYear && selectedEngine
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <div className="flex items-center gap-3 text-text-primary">
          <div className="p-2 rounded-xl bg-primary-50 text-primary-600 border border-primary-100 shrink-0">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base sm:text-lg">Araç Seçimi</div>
            <p className="text-xs text-text-secondary font-normal">
              Aracınıza uygun bakım paketlerini ve filtreleri filtreleyin
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Adım Göstergesi (Step Progress) */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div
            className={`p-2 rounded-lg border font-semibold transition-all ${
              selectedBrand
                ? 'bg-primary-50 text-primary-700 border-primary-200'
                : 'bg-surface text-text-primary border-primary-500 ring-1 ring-primary-500/20'
            }`}
          >
            <span className="block text-[10px] text-text-muted font-normal">1. Adım</span>
            <span className="truncate block font-bold">
              {selectedBrand ? selectedBrand.name : 'Marka'}
            </span>
          </div>

          <div
            className={`p-2 rounded-lg border font-semibold transition-all ${
              selectedModel
                ? 'bg-primary-50 text-primary-700 border-primary-200'
                : selectedBrand
                ? 'bg-surface text-text-primary border-primary-500 ring-1 ring-primary-500/20'
                : 'bg-surface-muted text-text-muted border-border'
            }`}
          >
            <span className="block text-[10px] text-text-muted font-normal">2. Adım</span>
            <span className="truncate block font-bold">
              {selectedModel ? selectedModel.name : 'Model'}
            </span>
          </div>

          <div
            className={`p-2 rounded-lg border font-semibold transition-all ${
              selectedYear
                ? 'bg-primary-50 text-primary-700 border-primary-200'
                : selectedModel
                ? 'bg-surface text-text-primary border-primary-500 ring-1 ring-primary-500/20'
                : 'bg-surface-muted text-text-muted border-border'
            }`}
          >
            <span className="block text-[10px] text-text-muted font-normal">3. Adım</span>
            <span className="truncate block font-bold">
              {selectedYear ? selectedYear : 'Yıl'}
            </span>
          </div>

          <div
            className={`p-2 rounded-lg border font-semibold transition-all ${
              selectedEngine
                ? 'bg-primary-50 text-primary-700 border-primary-200'
                : selectedYear
                ? 'bg-surface text-text-primary border-primary-500 ring-1 ring-primary-500/20'
                : 'bg-surface-muted text-text-muted border-border'
            }`}
          >
            <span className="block text-[10px] text-text-muted font-normal">4. Adım</span>
            <span className="truncate block font-bold">
              {selectedEngine ? selectedEngine.name : 'Motor'}
            </span>
          </div>
        </div>

        {/* 1. MARKA SEÇİMİ */}
        {!selectedBrand && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                Marka Seçiniz {brands.length > 0 && `(${brands.length} Marka)`}
              </span>
              {isLoadingBrands && (
                <span className="flex items-center gap-1.5 text-xs text-primary-600">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Yükleniyor...</span>
                </span>
              )}
            </div>

            {/* Arama Alanı */}
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Marka Ara... (örn: Renault, Volkswagen, Ford, BMW)"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
              />
              {brandSearch && (
                <button
                  type="button"
                  onClick={() => setBrandSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text-primary"
                >
                  Temizle
                </button>
              )}
            </div>

            {isLoadingBrands ? (
              <div className="p-10 text-center text-text-muted flex flex-col items-center justify-center gap-2 bg-surface-muted/40 rounded-xl">
                <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
                <span className="text-xs font-medium">Katalog markaları yükleniyor...</span>
              </div>
            ) : filteredBrands.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {filteredBrands.map((brand) => (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() => handleBrandSelect(brand)}
                    className="flex items-center justify-between p-3 rounded-xl border border-border hover:border-primary-500 hover:bg-primary-50/30 transition-all text-left text-sm font-semibold text-text-primary group cursor-pointer"
                  >
                    <span className="truncate">{brand.name}</span>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-text-muted text-sm bg-surface-muted rounded-xl">
                "{brandSearch}" kriterine uygun marka bulunamadı.
              </div>
            )}
          </div>
        )}

        {/* 2. MODEL SEÇİMİ */}
        {selectedBrand && !selectedModel && (
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-2">
                <span>{selectedBrand.name} Modelleri</span>
                {isLoadingModels && <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-600" />}
              </span>
              <button
                type="button"
                onClick={() => setSelectedBrand(undefined)}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium cursor-pointer"
              >
                ← Markayı Değiştir
              </button>
            </div>
            {isLoadingModels ? (
              <div className="p-10 text-center text-text-muted flex flex-col items-center justify-center gap-2 bg-surface-muted/40 rounded-xl">
                <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
                <span className="text-xs font-medium">{selectedBrand.name} modelleri yükleniyor...</span>
              </div>
            ) : models.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {models.map((model) => (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => handleModelSelect(model)}
                    className="p-3.5 rounded-xl border border-border hover:border-primary-500 hover:bg-primary-50/30 transition-all text-left group cursor-pointer"
                  >
                    <div className="font-bold text-text-primary text-sm group-hover:text-primary-700">
                      {model.name}
                    </div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {model.yearStart
                        ? `${model.yearStart} - ${model.yearEnd || 'Günümüz'}`
                        : model.years.length > 0
                        ? `${Math.min(...model.years)} - ${Math.max(...model.years)}`
                        : 'Katalog'}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-text-muted text-sm bg-surface-muted rounded-xl">
                Bu marka için kayıtlı model listelenemedi.
              </div>
            )}
          </div>
        )}

        {/* 3. YIL VE 4. MOTOR SEÇİMİ */}
        {selectedBrand && selectedModel && (
          <div className="space-y-4">
            {/* Mevcut Seçim Özeti & Sıfırla */}
            <div className="p-3 rounded-xl bg-surface-muted/70 border border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 truncate">
                <span className="font-bold text-text-primary">
                  {selectedBrand.name} {selectedModel.name}
                </span>
                {selectedYear && (
                  <span className="text-text-secondary font-medium">
                    · {selectedYear}
                  </span>
                )}
                {selectedEngine && (
                  <span className="text-primary-600 font-semibold truncate">
                    · {selectedEngine.name}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-text-muted hover:text-text-primary flex items-center gap-1 cursor-pointer shrink-0 ml-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Sıfırla</span>
              </button>
            </div>

            {/* Model Yılı Seçimi */}
            <div>
              <div className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Model Yılı</span>
                {isLoadingYears && <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-600" />}
              </div>
              {isLoadingYears ? (
                <div className="p-4 text-center text-xs text-text-muted flex items-center justify-center gap-2 bg-surface-muted/30 rounded-lg">
                  <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
                  <span>Yıllar yükleniyor...</span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                  {years.map((year) => (
                    <button
                      key={year}
                      type="button"
                      onClick={() => handleYearSelect(year)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        selectedYear === year
                          ? 'bg-primary-600 text-white border-primary-600 shadow-xs'
                          : 'bg-surface border-border text-text-secondary hover:border-border-strong hover:text-text-primary'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Motor Seçenekleri */}
            <div>
              <div className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Motor / Yakıt Tipi</span>
                {isLoadingEngines && <Loader2 className="w-3.5 h-3.5 animate-spin text-primary-600" />}
              </div>
              {isLoadingEngines ? (
                <div className="p-6 text-center text-xs text-text-muted flex items-center justify-center gap-2 bg-surface-muted/30 rounded-lg">
                  <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
                  <span>Motor varyantları yükleniyor...</span>
                </div>
              ) : engines.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {engines.map((engine) => (
                    <button
                      key={engine.id}
                      type="button"
                      onClick={() => handleEngineSelect(engine)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        selectedEngine?.id === engine.id
                          ? 'bg-primary-50/50 border-primary-500 ring-1 ring-primary-500'
                          : 'bg-surface border-border hover:border-border-strong'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-text-primary text-sm">
                          {engine.name}
                        </div>
                        <div className="text-xs text-text-secondary mt-0.5">
                          {engine.powerHp > 0 && `${engine.powerHp} HP`}
                          {engine.engineCode && ` · Kod: ${engine.engineCode}`}
                        </div>
                      </div>
                      {selectedEngine?.id === engine.id && (
                        <Check className="w-5 h-5 text-primary-600 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-text-muted bg-surface-muted rounded-xl">
                  {selectedYear
                    ? 'Bu model ve yıl için uygun motor varyantı bulunamadı.'
                    : 'Lütfen önce model yılı seçiniz.'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Alt Aksiyon Butonları */}
        <div className="pt-3 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <SlidersHorizontal className="w-3.5 h-3.5 text-primary-600" />
            <span>Katalog veritabanından filtrelenir</span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="md" onClick={onClose}>
              Vazgeç
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={!isComplete}
              onClick={handleSave}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Uyumlu Parçaları Göster
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
