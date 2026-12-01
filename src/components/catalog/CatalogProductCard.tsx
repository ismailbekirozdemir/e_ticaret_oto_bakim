import React from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Tag,
  Layers,
  FileText,
  ShoppingCart,
  Lock,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import {
  type CatalogVehicleProduct,
  REAL_CATEGORY_LABELS,
} from '@/services/catalogService';

export interface CatalogProductCardProps {
  product: CatalogVehicleProduct;
  onAddToCart?: (product: CatalogVehicleProduct) => void;
  className?: string;
}

export const CatalogProductCard: React.FC<CatalogProductCardProps> = ({
  product,
  onAddToCart,
  className = '',
}) => {
  const categoryLabel = REAL_CATEGORY_LABELS[product.category] || product.category;
  const hasValidPrice = typeof product.basePrice === 'number' && product.basePrice > 0;

  // Distinct badge colors per filter family
  const getCategoryBadgeVariant = (cat: string): 'primary' | 'success' | 'accent' | 'neutral' => {
    if (cat === 'air_filter') return 'primary';
    if (cat === 'oil_filter') return 'accent';
    if (cat === 'fuel_filter') return 'success';
    return 'neutral';
  };

  return (
    <div
      className={`flex flex-col justify-between p-5 rounded-2xl bg-surface border border-border hover:border-primary-500/60 hover:shadow-md transition-all duration-200 group ${className}`}
    >
      <div className="space-y-4">
        {/* Üst Kısım: Kategori Rozeti & SKU */}
        <div className="flex items-start justify-between gap-2">
          <Badge variant={getCategoryBadgeVariant(product.category)} size="sm">
            {categoryLabel}
          </Badge>

          <span className="font-mono text-[11px] font-bold text-text-muted bg-surface-muted px-2 py-0.5 rounded-md border border-border">
            {product.sku}
          </span>
        </div>

        {/* Ürün Başlığı & Marka */}
        <div>
          <h4 className="text-sm sm:text-base font-bold text-text-primary group-hover:text-primary-700 transition-colors line-clamp-2">
            {product.name}
          </h4>

          {product.mannCode && (
            <div className="flex items-center gap-1.5 mt-1 text-xs text-text-secondary">
              <Tag className="w-3.5 h-3.5 text-primary-600 shrink-0" />
              <span>
                OEM / MANN Ref:{' '}
                <strong className="font-mono text-text-primary">{product.mannCode}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Teknik Fitment / Konum Bilgisi */}
        <div className="p-3 rounded-xl bg-surface-muted/50 border border-border space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-[11px] text-text-secondary">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-text-muted" />
              <span>Fitment Konumu:</span>
            </span>
            <span className="font-bold text-text-primary">
              {product.position ? `Pozisyon ${product.position}` : 'Standart'}
            </span>
          </div>

          {product.fitmentNotes && (
            <div className="flex items-start gap-1 text-[11px] text-text-muted pt-1 border-t border-border">
              <FileText className="w-3 h-3 text-text-muted shrink-0 mt-0.5" />
              <span className="italic">{product.fitmentNotes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Alt Bilgi Barı: Doğrulama & Katalog Durumu / Fiyat & Sepet */}
      <div className="pt-4 mt-4 border-t border-border space-y-3">
        {/* Fitment ve Parça Durumu */}
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Katalog Uyumlu</span>
          </span>

          <span className="text-[11px] font-medium text-text-muted flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-primary-600" />
            <span>KNT Parçası</span>
          </span>
        </div>

        {/* Fiyat ve Sepete Ekleme Eylemi */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div>
            <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Birim Fiyat
            </div>
            {hasValidPrice ? (
              <div className="text-base font-extrabold text-text-primary">
                {product.basePrice.toLocaleString('tr-TR')} TL
              </div>
            ) : (
              <div className="text-xs font-semibold text-text-muted">
                Fiyat Belirleniyor
              </div>
            )}
          </div>

          {hasValidPrice ? (
            <button
              type="button"
              onClick={() => onAddToCart?.(product)}
              className="px-3 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Sepete Ekle</span>
            </button>
          ) : (
            <button
              type="button"
              disabled
              title="Bu ürünün perakende satış fiyatı henüz tanımlanmamıştır."
              className="px-3 py-1.5 rounded-xl bg-surface-muted text-text-muted font-semibold text-xs border border-border cursor-not-allowed opacity-75 flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-text-muted" />
              <span>Fiyat Sorunuz</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
