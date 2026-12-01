import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  PackageOpen,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { CatalogProductCard } from './CatalogProductCard';
import {
  fetchCatalogProductsByVehicle,
  groupCatalogProducts,
  type CatalogVehicleProduct,
} from '@/services/catalogService';
import type { SelectedVehicle } from '@/types/vehicle';
import { useCart } from '@/context/CartContext';

export interface CompatibleProductsSectionProps {
  vehicle?: SelectedVehicle;
  className?: string;
}

export const CompatibleProductsSection: React.FC<CompatibleProductsSectionProps> = ({
  vehicle,
  className = '',
}) => {
  const { addSingleProductToCart } = useCart();
  const vehicleId = vehicle?.vehicleId || vehicle?.engine?.id;

  const [products, setProducts] = useState<CatalogVehicleProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('all');

  const handleAddToCart = (product: CatalogVehicleProduct) => {
    if (!vehicle) return;
    try {
      addSingleProductToCart(product, vehicle);
    } catch (err) {
      console.warn('[CompatibleProductsSection] Sepete ekleme engellendi:', err);
    }
  };

  // Fetch products whenever vehicleId changes
  useEffect(() => {
    if (!vehicleId) {
      setProducts([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setError(null);
    setActiveTab('all');

    fetchCatalogProductsByVehicle(vehicleId)
      .then((data) => {
        if (isMounted) {
          setProducts(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('[CompatibleProductsSection] Error loading products for vehicle:', vehicleId, err);
        if (isMounted) {
          setError('Ürünler yüklenirken bir hata oluştu.');
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [vehicleId]);

  // Group products by functional category
  const groups = useMemo(() => {
    return groupCatalogProducts(products);
  }, [products]);

  // Filter products by selected tab
  const displayedProducts = useMemo(() => {
    if (activeTab === 'all') return products;
    const matchedGroup = groups.find((g) => g.id === activeTab);
    return matchedGroup ? matchedGroup.products : products;
  }, [activeTab, groups, products]);

  if (!vehicle || !vehicleId) {
    return null;
  }

  return (
    <section
      id="uyumlu-urunler"
      className={`scroll-mt-24 space-y-6 ${className}`}
    >
      {/* 1. BÖLÜM BAŞLIĞI VE ÖZET ŞERİDİ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-primary-600" />
              Fabrika Katalog Fitment Doğrulaması
            </span>
            <span className="text-border-strong">/</span>
            <span className="text-xs text-text-muted">
              {vehicle.brand?.name} {vehicle.model?.name} · {vehicle.year}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
            Seçilen Araca Uyumlu KNT Katalog Parçaları
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Bu motor ve üretim yılı için KNT fitment veritabanından doğrudan eşleşen orijinal filtreler
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {isLoading ? (
            <Badge variant="neutral" size="sm">
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
              Sorgulanıyor...
            </Badge>
          ) : (
            <Badge variant="primary" size="sm">
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              {products.length} Uyumlu Parça
            </Badge>
          )}
        </div>
      </div>

      {/* 2. KATEGORİ FİLTRELEME SEKMELERİ (TABLAR) */}
      {!isLoading && !error && products.length > 0 && groups.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'all'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'bg-surface border border-border text-text-secondary hover:text-text-primary hover:border-border-strong'
            }`}
          >
            <span>Tüm Parçalar</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeTab === 'all' ? 'bg-primary-700/60 text-white' : 'bg-surface-muted text-text-muted'
              }`}
            >
              {products.length}
            </span>
          </button>

          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setActiveTab(group.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === group.id
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'bg-surface border border-border text-text-secondary hover:text-text-primary hover:border-border-strong'
              }`}
            >
              <span>{group.title}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  activeTab === group.id
                    ? 'bg-primary-700/60 text-white'
                    : 'bg-surface-muted text-text-muted'
                }`}
              >
                {group.products.length}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* 3. İÇERİK DURUMU: LOADING / ERROR / EMPTY / GRID */}
      {isLoading ? (
        <div className="p-12 text-center bg-surface rounded-2xl border border-border flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-text-primary">
              Uyumlu Ürünler Yükleniyor...
            </h4>
            <p className="text-xs text-text-secondary">
              Seçilen araç için fitment veritabanı taranıyor
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-red-50/50 rounded-2xl border border-red-200 flex flex-col items-center justify-center gap-2 text-xs text-red-700">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <span className="font-bold">{error}</span>
          <span className="text-red-600/80">Lütfen internet bağlantınızı kontrol edip tekrar deneyin.</span>
        </div>
      ) : products.length === 0 ? (
        <div className="p-12 text-center bg-surface-muted/40 rounded-2xl border border-border flex flex-col items-center justify-center gap-3">
          <PackageOpen className="w-8 h-8 text-text-muted" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-text-primary">
              Bu Araç İçin Katalogda Uygun Ürün Bulunamadı
            </h4>
            <p className="text-xs text-text-secondary max-w-md">
              KNT filtre kataloğunda bu araç varyantı için henüz doğrudan tanımlı ürün fitment ilişkisi yer almamaktadır.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedProducts.map((product) => (
            <CatalogProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
};
