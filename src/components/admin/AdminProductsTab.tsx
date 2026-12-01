import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Database,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Edit2,
  X,
  CheckCircle2,
  Package,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import { dbService } from '@/lib/supabase';
import type { ProductRow } from '@/types/database';

export const CATEGORY_DEFINITIONS_ADMIN: Record<string, { label: string; badgeColor: string }> = {
  air_filter: {
    label: 'Hava Filtresi',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  oil_filter: {
    label: 'Yağ Filtresi',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  fuel_filter: {
    label: 'Yakıt Filtresi',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  },
  cabin_particulate: {
    label: 'Polen (Standart)',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  cabin_carbon: {
    label: 'Polen (Karbonlu)',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  },
  cabin_bio: {
    label: 'Polen (Biyo-Aktif)',
    badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
  },
  cabin_other: {
    label: 'Kabin (Özel/Diğer)',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
  },
  maintenance_set: {
    label: 'Bakım Seti (KNT Set)',
    badgeColor: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  },
};

export const AdminProductsTab: React.FC = () => {
  // Products and Pagination State
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Filters State
  const [searchInput, setSearchInput] = useState<string>('');
  const [activeSearch, setActiveSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');

  // Modal State for Price Editing
  const [editingProduct, setEditingProduct] = useState<ProductRow | null>(null);
  const [priceInput, setPriceInput] = useState<string>('');
  const [editModalError, setEditModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Load products from Supabase
  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);

    const { data, error } = await dbService.getProductsPaginated({
      page,
      pageSize,
      search: activeSearch,
      category: selectedCategory,
      brand: selectedBrand,
    });

    if (error) {
      setFetchError(error);
      setProducts([]);
      setTotalCount(0);
    } else if (data) {
      setProducts(data.products);
      setTotalCount(data.totalCount);
    }

    setIsLoading(false);
  }, [page, pageSize, activeSearch, selectedCategory, selectedBrand]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveSearch('');
    setPage(1);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setPage(1);
  };

  const handleBrandChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedBrand(e.target.value);
    setPage(1);
  };

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPageSize(Number(e.target.value));
    setPage(1);
  };

  // Open Edit Modal
  const handleOpenEditModal = (product: ProductRow) => {
    setEditingProduct(product);
    setPriceInput(product.base_price > 0 ? String(product.base_price) : '');
    setEditModalError(null);
  };

  const handleCloseEditModal = () => {
    setEditingProduct(null);
    setPriceInput('');
    setEditModalError(null);
  };

  // Submit Price Update
  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setEditModalError(null);

    // 1. Validate price input
    const cleanPrice = priceInput.trim().replace(',', '.');
    const numericPrice = Number(cleanPrice);

    if (!cleanPrice || isNaN(numericPrice)) {
      setEditModalError('Geçersiz Fiyat: Lütfen geçerli bir sayısal tutar giriniz (Örn: 450.00).');
      return;
    }

    if (numericPrice <= 0) {
      setEditModalError('Geçersiz Fiyat: Satış fiyatı 0 TL\'den büyük pozitif bir değer olmalıdır.');
      return;
    }

    if (numericPrice > 500000) {
      setEditModalError('Geçersiz Fiyat: Girilen fiyat makul perakende sınırlarını aşmaktadır (Maks: 500.000 TL).');
      return;
    }

    setIsSubmitting(true);

    // 2. Call updateProductPrice with strict auth and RLS enforcement
    const { data, error } = await dbService.updateProductPrice(editingProduct.id, numericPrice);

    setIsSubmitting(false);

    if (error || !data) {
      // Intentionally show explicit security/auth failure and DO NOT falsely update local state
      setEditModalError(
        error || 'Kayıt Başarısız: Sunucu tarafı RLS politikası gereği fiyat veritabanına kaydedilemedi.'
      );
      return;
    }

    // Only if server confirms update (when real admin session is configured in future)
    setActionSuccessMsg(`${editingProduct.sku} için fiyat başarıyla güncellendi.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
    handleCloseEditModal();
    loadProducts();
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const rangeStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, totalCount);

  return (
    <div className="space-y-6">
      {/* 1. ÜST BİLGİ VE GÜVENLİK BİLGİLENDİRME ŞERİDİ */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-500/10 text-accent-400 flex items-center justify-center shrink-0 border border-accent-500/20">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Gerçek KNT Ürün Kataloğu
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent-500/20 text-accent-300 border border-accent-500/30">
                Supabase Canlı
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Veritabanındaki doğrulanmış KNT filtre ve parça kataloğunu görüntüler ve fiyat durumunu denetler.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <div className="text-right">
            <div className="text-xs text-slate-400">Toplam Katalog Kaydı</div>
            <div className="text-lg font-black text-white">
              {totalCount.toLocaleString('tr-TR')} Ürün
            </div>
          </div>
          <button
            type="button"
            onClick={loadProducts}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
            title="Kataloğu Yenile"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* RLS VE YETKİLENDİRME DURUM BİLDİRİMİ */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-amber-300">
            Yönetici Yetkilendirme & RLS Güvenlik Durumu
          </div>
          <div className="text-amber-200/90 leading-relaxed">
            Veritabanındaki <code className="px-1 py-0.5 bg-amber-950/40 rounded text-amber-200 font-mono">products</code> tablosunda halka açık <code className="px-1 py-0.5 bg-amber-950/40 rounded text-amber-200 font-mono">SELECT</code> politikası aktiftir. Ancak istemci tarafında gerçek Supabase Auth admin oturumu bulunmadığından ve anonim anahtara doğrudan yazma yetkisi verilmediğinden, ürün fiyatı düzenleme işlemleri güvenlik gereği veritabanına yazılmadan engellenir.
          </div>
        </div>
      </div>

      {/* BAŞARI BİLDİRİMİ */}
      {actionSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* 2. ARAMA VE FİLTRELEME ARAÇLARI */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Arama Kutusu */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ürün adı, KNT SKU (Örn: KNT-HF-00001) veya MANN kodu (Örn: HU 712)..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs sm:text-sm placeholder-slate-500 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-all"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                title="Aramayı Temizle"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-accent-600/20 shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Filtrele</span>
          </button>

          {/* Kategori Filtresi */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-accent-500 transition-all cursor-pointer"
            >
              <option value="all">Tüm Kategoriler</option>
              {Object.entries(CATEGORY_DEFINITIONS_ADMIN).map(([catKey, def]) => (
                <option key={catKey} value={catKey}>
                  {def.label}
                </option>
              ))}
            </select>

            {/* Marka Filtresi */}
            <select
              value={selectedBrand}
              onChange={handleBrandChange}
              className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-accent-500 transition-all cursor-pointer"
            >
              <option value="all">Tüm Markalar</option>
              <option value="KNT">KNT</option>
            </select>
          </div>
        </form>

        {/* Aktif Filtre İpuçları & Sayaç */}
        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-2 flex-wrap">
            {activeSearch && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 text-[11px]">
                Arama: <strong className="text-white font-medium">"{activeSearch}"</strong>
                <button type="button" onClick={handleClearSearch} className="hover:text-rose-400 ml-1">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 text-[11px]">
                Kategori: <strong className="text-white font-medium">{CATEGORY_DEFINITIONS_ADMIN[selectedCategory]?.label}</strong>
                <button type="button" onClick={() => { setSelectedCategory('all'); setPage(1); }} className="hover:text-rose-400 ml-1">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          <div className="text-[11px] text-slate-400">
            Gösterilen: <strong className="text-slate-200 font-bold">{rangeStart} - {rangeEnd}</strong> / Toplam <strong className="text-slate-200 font-bold">{totalCount}</strong> kayıt
          </div>
        </div>
      </div>

      {/* 3. ÜRÜN TABLOSU / LİSTESİ */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin text-accent-400" />
            <div className="text-sm font-semibold text-slate-300">KNT Kataloğu Yükleniyor...</div>
            <div className="text-xs text-slate-500">Supabase üzerinden ürün kayıtları sorgulanıyor</div>
          </div>
        ) : fetchError ? (
          <div className="p-12 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
            <div className="text-sm font-bold text-rose-300">Ürünler Yüklenirken Hata Oluştu</div>
            <div className="text-xs text-slate-400 max-w-md mx-auto">{fetchError}</div>
            <button
              type="button"
              onClick={loadProducts}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Tekrar Dene
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Package className="w-10 h-10 text-slate-600 mx-auto" />
            <div className="text-sm font-bold text-slate-300">Kayıt Bulunamadı</div>
            <div className="text-xs text-slate-500 max-w-md mx-auto">
              Seçilen arama kriterlerine ve kategoriye uygun KNT ürünü bulunamadı. Lütfen filtrelerinizi sıfırlayarak tekrar deneyin.
            </div>
            {(activeSearch || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setActiveSearch('');
                  setSelectedCategory('all');
                  setSelectedBrand('all');
                  setPage(1);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Filtreleri Sıfırla
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">SKU / Kod</th>
                  <th className="py-3 px-4">OEM / MANN Ref</th>
                  <th className="py-3 px-4">Ürün Adı</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Marka</th>
                  <th className="py-3 px-4">Stok</th>
                  <th className="py-3 px-4">Perakende Satış Fiyatı</th>
                  <th className="py-3 px-4 text-right">Eylem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {products.map((p) => {
                  const hasPrice = typeof p.base_price === 'number' && p.base_price > 0;
                  const catDef = CATEGORY_DEFINITIONS_ADMIN[p.category] || {
                    label: p.category,
                    badgeColor: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
                  };

                  return (
                    <tr key={p.id} className="hover:bg-slate-850/60 transition-colors">
                      {/* SKU */}
                      <td className="py-3 px-4 font-mono font-bold text-white text-xs">
                        {p.sku}
                      </td>

                      {/* MANN Ref */}
                      <td className="py-3 px-4 font-mono text-slate-300 text-xs">
                        {p.mann_code ? (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                            {p.mann_code}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">-</span>
                        )}
                      </td>

                      {/* Ürün Adı */}
                      <td className="py-3 px-4">
                        <div className="text-slate-200 font-semibold text-xs sm:text-sm line-clamp-1">
                          {p.name}
                        </div>
                        {p.description && (
                          <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                            {p.description}
                          </div>
                        )}
                      </td>

                      {/* Kategori */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${catDef.badgeColor}`}
                        >
                          {catDef.label}
                        </span>
                      </td>

                      {/* Marka */}
                      <td className="py-3 px-4 text-slate-400 font-bold text-xs">
                        {p.brand || 'KNT'}
                      </td>

                      {/* Stok Durumu */}
                      <td className="py-3 px-4">
                        {p.in_stock ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            <span>Stokta Var</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                            <span>Tükendi</span>
                          </span>
                        )}
                      </td>

                      {/* Fiyat (base_price) */}
                      <td className="py-3 px-4">
                        {hasPrice ? (
                          <div className="font-extrabold text-emerald-400 text-xs sm:text-sm">
                            {p.base_price.toLocaleString('tr-TR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            TL
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 font-bold text-[11px]">
                            <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                            <span>Fiyat Belirlenmedi (0.00 TL)</span>
                          </div>
                        )}
                      </td>

                      {/* Eylem Butonu */}
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(p)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-accent-400" />
                          <span>Fiyat Düzenle</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. SAYFALAMA KONTROLLERİ */}
        {!isLoading && totalCount > 0 && (
          <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            {/* Sayfa Boyutu */}
            <div className="flex items-center gap-2 text-slate-400">
              <span>Sayfa başına kayıt:</span>
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-accent-500"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Sayfa Gezinme */}
            <div className="flex items-center gap-2">
              <span className="text-slate-400 mr-2">
                Sayfa <strong className="text-white">{page}</strong> / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Önceki Sayfa"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Sonraki Sayfa"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. FİYAT DÜZENLEME MODALI */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Başlığı */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-accent-500/10 text-accent-400 flex items-center justify-center border border-accent-500/20">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white tracking-tight">
                    KNT Ürün Fiyatı Düzenleme
                  </h4>
                  <p className="text-xs text-slate-400">
                    SKU: <span className="font-mono text-slate-200">{editingProduct.sku}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseEditModal}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ürün Bilgi Kartı */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2 text-xs">
              <div className="text-slate-200 font-bold text-sm">
                {editingProduct.name}
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-400 pt-1">
                <div>
                  <span>Kategori: </span>
                  <span className="text-slate-200 font-medium">
                    {CATEGORY_DEFINITIONS_ADMIN[editingProduct.category]?.label || editingProduct.category}
                  </span>
                </div>
                <div>
                  <span>MANN Referansı: </span>
                  <span className="font-mono text-slate-200">
                    {editingProduct.mann_code || 'Belirtilmemiş'}
                  </span>
                </div>
                <div>
                  <span>Marka: </span>
                  <span className="text-slate-200">{editingProduct.brand}</span>
                </div>
                <div>
                  <span>Mevcut Fiyat: </span>
                  <span className="text-amber-400 font-bold">
                    {editingProduct.base_price > 0
                      ? `${editingProduct.base_price.toLocaleString('tr-TR')} TL`
                      : '0.00 TL (Fiyat Belirlenmedi)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSavePrice} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Yeni Perakende Satış Fiyatı (TL)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={priceInput}
                    onChange={(e) => {
                      setPriceInput(e.target.value);
                      if (editModalError) setEditModalError(null);
                    }}
                    placeholder="Örn: 420.00"
                    className="w-full pl-3.5 pr-12 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-bold text-sm focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500"
                    autoFocus
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    TL
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Müşteri sepetine ve uyumlu parça kartına aktarılacak nihai KDV dahil baz satış fiyatıdır.
                </p>
              </div>

              {/* GÜVENLİK / YETKİ KİLİDİ UYARISI */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/20 text-xs text-amber-300/90 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-300">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Güvenlik Doğrulaması & RLS Kilidi</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Supabase veritabanında anonim anahtara doğrudan UPDATE izni verilmemiştir. Yetkili sunucu oturumu doğrulanmadan yapılacak kaydetme talepleri güvenlik duvarınca reddedilir ve veritabanı bütünlüğü korunur.
                </p>
              </div>

              {/* Hata Bildirimi */}
              {editModalError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">{editModalError}</div>
                </div>
              )}

              {/* Butonlar */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseEditModal}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold transition-all shadow-lg shadow-accent-600/30 cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Kaydediliyor...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Fiyatı Kaydet</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
