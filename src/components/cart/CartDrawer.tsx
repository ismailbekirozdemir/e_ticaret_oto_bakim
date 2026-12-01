import React, { useEffect } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Car,
  ArrowRight,
  Droplets,
  Layers,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';

export interface CartDrawerProps {
  onStartShopping?: () => void;
  onProceedToCheckout?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onStartShopping,
  onProceedToCheckout,
}) => {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    summary,
  } = useCart();

  // Close on Escape & Lock body scroll
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart();
      }
    };

    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      {/* 1. BACKDROP OVERLAY */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-200"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* 2. SLIDE-OVER DRAWER PANEL */}
      <div className="fixed inset-y-0 right-0 max-w-md w-full bg-surface shadow-2xl flex flex-col z-10 border-l border-border animate-in slide-in-from-right duration-200">
        {/* ÜST BAR: BAŞLIK, ÜRÜN ADEDİ VE KAPAT BUTONU */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border bg-surface">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-600 border border-primary-100 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 id="cart-drawer-title" className="text-base sm:text-lg font-bold text-text-primary leading-tight">
                Sepetim
              </h2>
              <span className="text-xs text-text-secondary font-medium">
                {summary.itemCount} ürün
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-text-muted hover:text-rose-600 transition-colors px-2 py-1 rounded cursor-pointer"
                title="Sepeti Boşalt"
              >
                Temizle
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
              aria-label="Sepeti Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3. İÇERİK LİSTESİ VEYA BOŞ SEPET GÖRÜNÜMÜ */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {items.length === 0 ? (
            /* BOŞ SEPET GÖRÜNÜMÜ */
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-surface-muted border border-border flex items-center justify-center text-text-muted">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-text-primary">
                  Sepetiniz Boş
                </h3>
                <p className="text-xs text-text-secondary max-w-xs mx-auto leading-relaxed">
                  Sepetinize henüz bir bakım paketi eklemediniz.
                </p>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  closeCart();
                  if (onStartShopping) {
                    onStartShopping();
                  } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                leftIcon={<Car className="w-4 h-4" />}
                className="font-bold px-6"
              >
                Araç Seç ve Parçaları Gör
              </Button>
            </div>
          ) : (
            /* DOLU SEPET ÜRÜN KARTLARI */
            items.map((item) => {
              if (item.type === 'package') {
                const tierLabel =
                  item.package.tier === 'premium'
                    ? 'Premium'
                    : item.package.tier === 'standard'
                    ? 'Standart'
                    : 'Ekonomik';

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-border bg-surface shadow-xs space-y-3"
                  >
                    {/* Ürün Başlığı & Sil Butonu */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <Badge variant="neutral" size="sm">
                            {tierLabel}
                          </Badge>
                        </div>
                        <h4 className="text-sm font-bold text-text-primary leading-snug">
                          {item.package.title}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        title="Ürünü Sil"
                        aria-label={`${item.package.title} ürününü sepetten çıkar`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Seçili Araç Bilgisi */}
                    {item.vehicle?.brand && (
                      <div className="flex items-center gap-1.5 text-xs text-text-secondary bg-surface-muted/60 p-2 rounded-lg border border-border">
                        <Car className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                        <span className="font-medium text-text-primary truncate">
                          {item.vehicle.brand.name} {item.vehicle.model?.name}{' '}
                          {item.vehicle.year && `(${item.vehicle.year})`} ·{' '}
                          {item.vehicle.engine?.name}
                        </span>
                      </div>
                    )}

                    {/* Temel Paket İçeriği */}
                    <div className="text-xs text-text-secondary space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                        <span className="truncate">
                          {item.package.oil.productName} ({item.package.oil.volumeLiters}L)
                        </span>
                      </div>
                      {item.package.filters.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-text-muted shrink-0" />
                          <span className="truncate">
                            {item.package.filters[0].brand} Filtre Seti ({item.package.filters.length} Filtre)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Seçilen Eklentiler (Add-ons) */}
                    {item.selectedAddons.length > 0 && (
                      <div className="pt-2 border-t border-border space-y-1">
                        <div className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                          Eklenen Opsiyonlar:
                        </div>
                        <div className="space-y-1">
                          {item.selectedAddons.map((addon) => (
                            <div
                              key={addon.id}
                              className="flex items-center justify-between text-xs text-text-secondary bg-surface-muted/40 px-2 py-1 rounded border border-border-subtle"
                            >
                              <span className="truncate font-medium">
                                + {addon.title}
                              </span>
                              <span className="font-semibold text-text-primary shrink-0 ml-2">
                                +{addon.price.toLocaleString('tr-TR')} TL
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Fiyat ve Adet Değiştirici */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-border">
                      {/* Adet Değiştirici (- / +) */}
                      <div className="flex items-center border border-border rounded-lg overflow-hidden bg-surface">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 hover:bg-surface-muted text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                          aria-label="Adet Azalt"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-text-primary select-none font-mono">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 hover:bg-surface-muted text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                          aria-label="Adet Artır"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Kalem Toplam Fiyatı */}
                      <div className="text-right">
                        <div className="text-sm sm:text-base font-bold text-text-primary">
                          {(item.unitPrice * item.quantity).toLocaleString('tr-TR')} TL
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[10px] text-text-muted">
                            Birim: {item.unitPrice.toLocaleString('tr-TR')} TL
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              // item.type === 'single_product' (KNT Tekil Ürün)
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-border bg-surface shadow-xs space-y-3"
                >
                  {/* Ürün Başlığı & Sil Butonu */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Badge variant="primary" size="sm">
                          KNT Parçası
                        </Badge>
                        <span className="font-mono text-[10px] font-bold text-text-muted bg-surface-muted px-1.5 py-0.5 rounded border border-border">
                          {item.product.sku}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-text-primary leading-snug">
                        {item.product.name}
                      </h4>
                      {item.product.mannCode && (
                        <div className="text-[11px] text-text-muted font-mono mt-0.5">
                          Ref: {item.product.mannCode}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 rounded-lg text-text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                      title="Ürünü Sil"
                      aria-label={`${item.product.name} ürününü sepetten çıkar`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Uyumlu Araç Bilgisi */}
                  {item.vehicleContext && (
                    <div className="flex items-center gap-1.5 text-xs text-text-secondary bg-surface-muted/60 p-2 rounded-lg border border-border">
                      <Car className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                      <span className="font-medium text-text-primary truncate">
                        {item.vehicleContext.brandName} {item.vehicleContext.modelName}{' '}
                        {item.vehicleContext.year > 0 && `(${item.vehicleContext.year})`} ·{' '}
                        {item.vehicleContext.engineName}
                        {item.vehicleContext.fitmentPosition && ` · ${item.vehicleContext.fitmentPosition}`}
                      </span>
                    </div>
                  )}

                  {/* Fiyat ve Adet Değiştirici */}
                  <div className="flex items-center justify-between pt-2.5 border-t border-border">
                    {/* Adet Değiştirici (- / +) */}
                    <div className="flex items-center border border-border rounded-lg overflow-hidden bg-surface">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-surface-muted text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                        aria-label="Adet Azalt"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-text-primary select-none font-mono">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-surface-muted text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                        aria-label="Adet Artır"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Kalem Toplam Fiyatı */}
                    <div className="text-right">
                      <div className="text-sm sm:text-base font-bold text-text-primary">
                        {(item.unitPrice * item.quantity).toLocaleString('tr-TR')} TL
                      </div>
                      {item.quantity > 1 && (
                        <div className="text-[10px] text-text-muted">
                          Birim: {item.unitPrice.toLocaleString('tr-TR')} TL
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* 4. ALT ÖZET & SİPARİŞİ TAMAMLA CTA BARI */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-border bg-surface-muted/40 space-y-3">
            {/* Tutar Kırılımları */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-text-secondary">
                <span>Ara Toplam</span>
                <span className="font-semibold text-text-primary">
                  {summary.subtotal.toLocaleString('tr-TR')} TL
                </span>
              </div>

              {summary.discountTotal > 0 && (
                <div className="flex items-center justify-between text-rose-600 font-medium">
                  <span>İndirim</span>
                  <span>-{summary.discountTotal.toLocaleString('tr-TR')} TL</span>
                </div>
              )}

              <div className="flex items-center justify-between text-text-secondary">
                <span>Kargo</span>
                <span className="font-semibold text-text-primary">
                  {summary.shippingTotal === 0 ? '0,00 TL' : `${summary.shippingTotal.toLocaleString('tr-TR')} TL`}
                </span>
              </div>

              <div className="pt-2 border-t border-border flex items-baseline justify-between text-text-primary">
                <div>
                  <div className="text-sm font-bold">Genel Toplam</div>
                  <div className="text-[10px] text-text-muted">KDV Dahil</div>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-text-primary tracking-tight">
                  {summary.total.toLocaleString('tr-TR')} TL
                </div>
              </div>
            </div>

            {/* Siparişi Tamamla Butonu */}
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => {
                closeCart();
                if (onProceedToCheckout) {
                  onProceedToCheckout();
                }
              }}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="py-3 text-base font-bold"
            >
              Siparişi Tamamla
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
