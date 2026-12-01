import React, { useState } from 'react';
import {
  CreditCard,
  Building2,
  ArrowLeft,
  FileSearch,
  Tag,
  AlertCircle,
  Car,
  Package,
  Layers,
  Droplets,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/common/Button';
import { OrderSuccessModal } from '@/components/checkout/OrderSuccessModal';
import { dbService, isSupabaseConfigured } from '@/lib/supabase';
import type { Json, OrderInsert } from '@/types/database';
import { SITE_CONFIG } from '@/constants/branding';

export interface CheckoutPageProps {
  onBackToShopping: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onBackToShopping }) => {
  const { items, summary, clearCart } = useCart();

  // Form States
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');

  // VIN & Ruhsat Teyidi
  const [attachVin, setAttachVin] = useState(false);
  const [vinNumber, setVinNumber] = useState('');

  // Payment Method: 'card' | 'wire'
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wire'>('card');

  // Credit Card Inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Coupon Code
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountRate?: number;
    amount?: number;
  } | null>(null);
  const [couponError, setCouponError] = useState('');

  // Submission & Success
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Card formatting
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setCardExpiry(raw);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const clean = couponCode.trim().toUpperCase();

    if (clean === 'BAKIM10') {
      const discount = Math.round(summary.subtotal * 0.1);
      setAppliedCoupon({ code: 'BAKIM10', amount: discount, discountRate: 10 });
    } else if (clean === 'OTO100') {
      setAppliedCoupon({ code: 'OTO100', amount: 100 });
    } else {
      setCouponError('Geçersiz indirim kodu.');
    }
  };

  // Calculations with coupon
  const couponDiscount = appliedCoupon?.amount || 0;
  const netTotal = Math.max(0, summary.total - couponDiscount);

  const cleanCardNumber = cardNumber.replace(/\s+/g, '');

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !phone || !email || !city || !address) {
      alert('Lütfen teslimat ve iletişim bilgilerini eksiksiz doldurunuz.');
      return;
    }

    if (paymentMethod === 'card') {
      if (cleanCardNumber.length < 16 || !cardHolder || !cardExpiry || cardCvv.length < 3) {
        alert('Lütfen kart bilgilerinizi eksiksiz doldurunuz.');
        return;
      }
    }

    setIsProcessing(true);

    const generatedOrderNo = `#ORD-${Date.now().toString().slice(-6)}`;

    const newOrderData: OrderInsert = {
      id: `ord-${Date.now()}`,
      order_number: generatedOrderNo,
      customer_name: fullName,
      customer_phone: phone,
      customer_email: email,
      shipping_address: `${address}, ${district} / ${city}`,
      vin_number: attachVin && vinNumber ? vinNumber : null,
      total_amount: netTotal,
      status: (attachVin && vinNumber ? 'vin_check' : 'pending') as 'pending' | 'vin_check',
      items: items.map((item) => {
        if (item.type === 'package') {
          return {
            itemType: 'package',
            packageId: item.package.id,
            packageTitle: item.package.title,
            vehicle: item.vehicle
              ? `${item.vehicle.brand?.name} ${item.vehicle.model?.name} (${item.vehicle.year}) ${item.vehicle.engine?.name}`
              : null,
            oil: item.package.oil.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            addons: item.selectedAddons.map((a) => a.title),
          };
        }

        // item.type === 'single_product' (KNT tekil ürün)
        return {
          itemType: 'single_product',
          productId: item.product.id,
          sku: item.product.sku,
          productName: item.product.name,
          packageTitle: item.product.name, // Admin paneli geriye dönük uyumluluk
          category: item.product.category,
          brand: item.product.brand,
          mannCode: item.product.mannCode,
          vehicle: `${item.vehicleContext.brandName} ${item.vehicleContext.modelName} (${item.vehicleContext.year}) ${item.vehicleContext.engineName}`,
          vehicleContext: item.vehicleContext,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          addons: [],
        };
      }) as unknown as Json,
      created_at: new Date().toISOString(),
    };

    // Save local mirror to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('otobakimseti_local_orders') || '[]');
      localStorage.setItem('otobakimseti_local_orders', JSON.stringify([newOrderData, ...existing]));
    } catch (err) {
      console.error('[LocalStorage Order Error]:', err);
    }

    // Optional Supabase DB Sync
    if (isSupabaseConfigured()) {
      dbService
        .submitOrder(newOrderData)
        .catch((err) => console.error('[Supabase Order Submit Error]:', err));
    }

    // Payment simulation
    setTimeout(() => {
      setIsProcessing(false);
      setOrderNumber(generatedOrderNo);
      setIsSuccessModalOpen(true);
      clearCart();
    }, 1000);
  };

  return (
    <div className="bg-background min-h-screen py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Üst Navigasyon & Başlık */}
        <div className="flex items-center gap-3 pb-4 border-b border-border">
          <button
            type="button"
            onClick={onBackToShopping}
            className="p-2 rounded-xl bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
            title="Alışverişe Geri Dön"
            aria-label="Alışverişe Geri Dön"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Sipariş ve Teslimat
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Lütfen teslimat ve ödeme bilgilerinizi giriniz
            </p>
          </div>
        </div>

        {items.length === 0 && !isSuccessModalOpen ? (
          <div className="p-10 text-center bg-surface rounded-2xl border border-border shadow-xs space-y-4 max-w-md mx-auto">
            <Package className="w-12 h-12 text-text-muted mx-auto" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-text-primary">Sepetiniz Boş</h2>
              <p className="text-xs text-text-secondary">
                Sipariş verebilmek için sepetinizde en az bir ürün bulunmalıdır.
              </p>
            </div>
            <Button variant="primary" size="md" onClick={onBackToShopping}>
              Alışverişe Başla
            </Button>
          </div>
        ) : (
          /* 2 SÜTUNLU CHECKOUT DÜZENİ */
          <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* SOL SÜTUN (FORM ADIMLARI): 7 Kolon */}
            <div className="lg:col-span-7 space-y-5">
              {/* ADIM 1: İLETİŞİM & TESLİMAT BİLGİLERİ */}
              <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary-600 text-white font-bold text-xs flex items-center justify-center">
                      1
                    </span>
                    <h2 className="text-base font-bold text-text-primary">
                      Teslimat ve İletişim Bilgileri
                    </h2>
                  </div>
                  <span className="text-[11px] text-text-muted">* Zorunlu</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                      Ad Soyad *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ahmet Yılmaz"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                      Telefon Numarası *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface transition-all"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                      E-Posta Adresi *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@posta.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                      İl *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="İstanbul"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                      İlçe *
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Kadıköy"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface transition-all"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                      Açık Teslimat Adresi *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Mahalle, Sokak, Bina No, Daire..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* ADIM 2: ŞASİ NUMARASI BİLGİSİ (İSTEĞE BAĞLI) */}
              <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <span className="w-6 h-6 rounded-full bg-primary-600 text-white font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h2 className="text-base font-bold text-text-primary">
                    Şasi (VIN) Bilgisi (İsteğe Bağlı)
                  </h2>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-muted/60 border border-border space-y-2.5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={attachVin}
                      onChange={(e) => setAttachVin(e.target.checked)}
                      className="mt-0.5 w-4 h-4 text-primary-600 rounded border-border-strong focus:ring-primary-500 cursor-pointer"
                    />
                    <div className="text-xs text-text-secondary leading-relaxed">
                      <strong className="text-text-primary block font-semibold">
                        Siparişe 17 haneli şasi numaramı eklemek istiyorum.
                      </strong>
                      <span>
                        Parçaların araç motor kodunuzla katalog eşleşmesini teyit etmek için şasi kodunuzu girebilirsiniz.
                      </span>
                    </div>
                  </label>

                  {attachVin && (
                    <div className="pt-1">
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={17}
                          value={vinNumber}
                          onChange={(e) => setVinNumber(e.target.value.toUpperCase())}
                          placeholder="17 Haneli Şasi No (Örn: VF1RFB00860123456)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border font-mono text-xs tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
                        />
                        <FileSearch className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                      <div className="text-[11px] text-text-muted mt-1">
                        Şasi numarası araç ruhsatının (E) kodunda yer alır.
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ADIM 3: ÖDEME YÖNTEMİ */}
              <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <span className="w-6 h-6 rounded-full bg-primary-600 text-white font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <h2 className="text-base font-bold text-text-primary">
                    Ödeme Yöntemi
                  </h2>
                </div>

                {/* Ödeme Türü Seçici */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-primary-600 bg-primary-50/40 text-text-primary font-bold'
                        : 'border-border hover:border-border-strong text-text-secondary bg-surface'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-primary-600" />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold">Banka / Kredi Kartı</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wire')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                      paymentMethod === 'wire'
                        ? 'border-primary-600 bg-primary-50/40 text-text-primary font-bold'
                        : 'border-border hover:border-border-strong text-text-secondary bg-surface'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-text-muted" />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold">Banka Havalesi / EFT</div>
                    </div>
                  </button>
                </div>

                {/* Kart Bilgileri Giriş Alanı */}
                {paymentMethod === 'card' ? (
                  <div className="space-y-3.5 pt-1">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                          Kart Üzerindeki İsim
                        </label>
                        <input
                          type="text"
                          required
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                          placeholder="AHMET YILMAZ"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                          Kart Numarası
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="0000 0000 0000 0000"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-border font-mono text-sm tracking-wider focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                            Son Kullanma (AA/YY)
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            value={cardExpiry}
                            onChange={handleExpiryChange}
                            placeholder="12/28"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border font-mono text-sm tracking-wider focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">
                            Güvenlik Kodu (CVV)
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={3}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                            placeholder="•••"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-border font-mono text-sm tracking-wider focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Havale / EFT Bilgileri */
                  <div className="p-4 rounded-xl bg-surface-muted/60 border border-border space-y-2.5 text-xs">
                    <div className="font-semibold text-text-primary">
                      Banka Hesap Bilgileri:
                    </div>
                    <div className="space-y-2 text-text-secondary">
                      <div className="p-2.5 rounded-lg bg-surface border border-border">
                        <strong className="text-text-primary">İş Bankası:</strong> TR12 0006 4000 0011 2233 4455 66
                        <div className="text-[11px] text-text-muted">Alıcı: {SITE_CONFIG.brandName}</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-surface border border-border">
                        <strong className="text-text-primary">Garanti BBVA:</strong> TR34 0006 2000 0099 8877 6655 44
                        <div className="text-[11px] text-text-muted">Alıcı: {SITE_CONFIG.brandName}</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-text-muted pt-1">
                      Sipariş onayından sonra oluşturulan sipariş numarasını havale açıklamasına ekleyiniz.
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* SAĞ SÜTUN (SİPARİŞ ÖZETİ & NET TUTAR): 5 Kolon */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-4 sticky top-20">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <h3 className="text-base font-bold text-text-primary">
                    Sipariş Özeti
                  </h3>
                  <span className="text-xs text-text-secondary font-medium">
                    {summary.itemCount} ürün
                  </span>
                </div>

                {/* Sepetteki Ürünler Listesi */}
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {items.map((item) => {
                    if (item.type === 'package') {
                      return (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-surface-muted/50 border border-border space-y-1.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-semibold text-text-primary leading-snug">
                              {item.package.title}
                              {item.quantity > 1 && (
                                <span className="text-text-muted ml-1">x{item.quantity}</span>
                              )}
                            </div>
                            <span className="font-bold text-text-primary shrink-0">
                              {(item.unitPrice * item.quantity).toLocaleString('tr-TR')} TL
                            </span>
                          </div>

                          {item.vehicle?.brand && (
                            <div className="text-[11px] text-text-secondary flex items-center gap-1">
                              <Car className="w-3 h-3 text-primary-600" />
                              <span>
                                {item.vehicle.brand.name} {item.vehicle.model?.name} · {item.vehicle.engine?.name}
                              </span>
                            </div>
                          )}

                          {/* Temel Paket İçeriği */}
                          <div className="text-[11px] text-text-muted space-y-0.5 pt-0.5">
                            <div className="flex items-center gap-1">
                              <Droplets className="w-3 h-3 text-primary-600" />
                              <span>{item.package.oil.productName} ({item.package.oil.volumeLiters}L)</span>
                            </div>
                            {item.package.filters.length > 0 && (
                              <div className="flex items-center gap-1">
                                <Layers className="w-3 h-3 text-text-muted" />
                                <span>{item.package.filters[0].brand} Filtre Seti ({item.package.filters.length} Adet)</span>
                              </div>
                            )}
                          </div>

                          {/* Eklentiler */}
                          {item.selectedAddons.length > 0 && (
                            <div className="space-y-0.5 pt-1 border-t border-border-subtle text-[11px]">
                              {item.selectedAddons.map((addon) => (
                                <div key={addon.id} className="flex items-center justify-between text-text-secondary">
                                  <span>+ {addon.title}</span>
                                  <span className="font-semibold text-text-primary">+{addon.price.toLocaleString('tr-TR')} TL</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }

                    // item.type === 'single_product' (KNT Tekil Ürün)
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-surface-muted/50 border border-border space-y-1.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-text-primary leading-snug">
                              {item.product.name}
                              {item.quantity > 1 && (
                                <span className="text-text-muted ml-1">x{item.quantity}</span>
                              )}
                            </div>
                            <div className="text-[10px] font-mono text-text-muted mt-0.5">
                              SKU: {item.product.sku} {item.product.mannCode && `· Ref: ${item.product.mannCode}`}
                            </div>
                          </div>
                          <span className="font-bold text-text-primary shrink-0">
                            {(item.unitPrice * item.quantity).toLocaleString('tr-TR')} TL
                          </span>
                        </div>

                        {item.vehicleContext && (
                          <div className="text-[11px] text-text-secondary flex items-center gap-1">
                            <Car className="w-3 h-3 text-primary-600" />
                            <span>
                              {item.vehicleContext.brandName} {item.vehicleContext.modelName} · {item.vehicleContext.engineName}
                              {item.vehicleContext.fitmentPosition && ` · ${item.vehicleContext.fitmentPosition}`}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* İndirim Kuponu Girişi */}
                <div className="pt-2 border-t border-border">
                  <div className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-text-muted" />
                    <span>Kupon Kodu</span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Kupon Kodu (Örn: BAKIM10)"
                      className="flex-1 px-3 py-2 rounded-xl border border-border text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 bg-surface"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleApplyCoupon}
                      className="text-xs font-semibold whitespace-nowrap px-3"
                    >
                      Uygula
                    </Button>
                  </div>

                  {couponError && (
                    <div className="text-[11px] text-rose-600 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>{couponError}</span>
                    </div>
                  )}

                  {appliedCoupon && (
                    <div className="text-[11px] text-emerald-700 font-semibold flex items-center justify-between bg-emerald-50 p-2 rounded-lg border border-emerald-200 mt-2">
                      <span>✓ {appliedCoupon.code} İndirimi</span>
                      <span>-{appliedCoupon.amount?.toLocaleString('tr-TR')} TL</span>
                    </div>
                  )}
                </div>

                {/* Tutar Dökümü */}
                <div className="space-y-1.5 pt-3 border-t border-border text-xs text-text-secondary">
                  <div className="flex items-center justify-between">
                    <span>Ara Toplam</span>
                    <span className="font-semibold text-text-primary">
                      {summary.subtotal.toLocaleString('tr-TR')} TL
                    </span>
                  </div>

                  {summary.discountTotal > 0 && (
                    <div className="flex items-center justify-between text-rose-600 font-medium">
                      <span>Paket İndirimi</span>
                      <span>-{summary.discountTotal.toLocaleString('tr-TR')} TL</span>
                    </div>
                  )}

                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-emerald-700 font-semibold">
                      <span>Kupon İndirimi ({appliedCoupon.code})</span>
                      <span>-{appliedCoupon.amount?.toLocaleString('tr-TR')} TL</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span>Kargo Ücreti</span>
                    <span className="font-semibold text-text-primary">
                      {summary.shippingTotal === 0 ? '0,00 TL' : `${summary.shippingTotal.toLocaleString('tr-TR')} TL`}
                    </span>
                  </div>

                  <div className="pt-2.5 border-t border-border flex items-baseline justify-between text-text-primary">
                    <div>
                      <div className="text-sm font-bold">Ödenecek Tutar</div>
                      <div className="text-[10px] text-text-muted">KDV Dahil</div>
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-text-primary tracking-tight">
                      {netTotal.toLocaleString('tr-TR')} TL
                    </div>
                  </div>
                </div>

                {/* Ödeme Butonu */}
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isProcessing}
                  className="py-3 text-base font-bold"
                >
                  {isProcessing
                    ? 'Sipariş İşleniyor...'
                    : `Siparişi Onayla (${netTotal.toLocaleString('tr-TR')} TL)`}
                </Button>
              </div>
            </div>
          </form>
        )}

        {/* BAŞARILI SİPARİŞ MODALI */}
        <OrderSuccessModal
          isOpen={isSuccessModalOpen}
          onClose={() => setIsSuccessModalOpen(false)}
          orderNumber={orderNumber}
          customerName={fullName}
          totalAmount={netTotal}
          deliveryAddress={`${address}, ${district} / ${city}`}
          vinNote={attachVin ? vinNumber : undefined}
          onContinueShopping={onBackToShopping}
        />
      </div>
    </div>
  );
};
