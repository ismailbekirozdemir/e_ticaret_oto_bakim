import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldAlert,
  Car,
  CheckCircle2,
  Clock,
  Truck,
  RotateCcw,
  Search,
  Eye,
  X,
  Lock,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  FileSearch,
  Copy,
  Check,
  CheckCircle,
  Database,
  RefreshCw,
} from 'lucide-react';
import { dbService, isSupabaseConfigured } from '@/lib/supabase';
import { SITE_CONFIG } from '@/constants/branding';
import { AdminProductsTab } from '@/components/admin/AdminProductsTab';
import type { OrderRow, OrderStatus } from '@/types/database';

export interface AdminPageProps {
  onBackToStore: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onBackToStore }) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('otobakimseti_admin_session') === 'active';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Tab State: 'orders' | 'products'
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');

  // Orders State
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);
  const [copiedVin, setCopiedVin] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Load orders from Supabase & localStorage mirror (No fake seed orders injected)
  const loadOrders = async () => {
    setIsLoadingOrders(true);
    let loadedOrders: OrderRow[] = [];

    // Try Supabase first if configured
    if (isSupabaseConfigured()) {
      const { data, error } = await dbService.getAllOrders();
      if (!error && data) {
        loadedOrders = data;
      }
    } else {
      // Local mirror fallback only when Supabase is not configured
      try {
        const local = JSON.parse(localStorage.getItem('otobakimseti_local_orders') || '[]');
        if (Array.isArray(local)) {
          loadedOrders = local;
        }
      } catch {
        loadedOrders = [];
      }
    }

    setOrders(loadedOrders);
    setIsLoadingOrders(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    }
  }, [isAuthenticated]);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('otobakimseti_admin_session', 'active');
      setAuthError('');
    } else {
      setAuthError('Hatalı şifre! (Varsayılan test şifresi: admin123)');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('otobakimseti_admin_session');
    setPasswordInput('');
  };

  // Status Change Handler
  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    // 1. Update local state
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    );

    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }

    // 2. Update localStorage mirror
    try {
      const current = JSON.parse(localStorage.getItem('otobakimseti_local_orders') || '[]');
      const updated = current.map((ord: OrderRow) =>
        ord.id === orderId ? { ...ord, status: newStatus } : ord
      );
      localStorage.setItem('otobakimseti_local_orders', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    // 3. Update Supabase if configured
    if (isSupabaseConfigured()) {
      await dbService.updateOrderStatus(orderId, newStatus);
    }

    setSaveSuccessMsg(`Sipariş durumu "${getStatusLabel(newStatus)}" olarak güncellendi.`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  // Copy VIN to clipboard
  const handleCopyVin = (vin: string) => {
    navigator.clipboard.writeText(vin);
    setCopiedVin(vin);
    setTimeout(() => setCopiedVin(null), 2000);
  };

  // Calculations for Summary Cards
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingVinChecks = orders.filter((o) => o.status === 'vin_check').length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

    return {
      totalOrders,
      pendingVinChecks,
      totalRevenue,
    };
  }, [orders]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.order_number.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.customer_name.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.customer_phone.includes(orderSearch) ||
        (order.vin_number && order.vin_number.toLowerCase().includes(orderSearch.toLowerCase()));

      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, orderSearch, statusFilter]);

  // Status Helpers
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'vin_check':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            Şasi Kontrolünde
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Beklemede
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">
            <Truck className="w-3.5 h-3.5 text-sky-400" />
            Kargoya Verildi
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Teslim Edildi
          </span>
        );
      default:
        return null;
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case 'vin_check':
        return 'Şasi Kontrolünde';
      case 'pending':
        return 'Beklemede';
      case 'shipped':
        return 'Kargoya Verildi';
      case 'delivered':
        return 'Teslim Edildi';
    }
  };

  // 1. LOGIN GATE
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-500 to-accent-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-accent-600/30">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {SITE_CONFIG.brandName} Yönetici Paneli
            </h1>
            <p className="text-xs text-slate-400">
              Siparişleri yönetmek ve ürün fiyatlarını güncellemek için yönetici şifresini giriniz.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Yönetici Şifresi
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Şifreyi giriniz (admin123)"
                className="w-full px-4 py-3 rounded-xl bg-slate-850 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-accent-500 text-sm placeholder:text-slate-500"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-accent-500 hover:bg-accent-600 text-white font-bold text-sm transition-all shadow-lg shadow-accent-600/30 cursor-pointer active:scale-95"
            >
              Yönetici Girişi Yap
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <button
              type="button"
              onClick={onBackToStore}
              className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Mağazaya Dön</span>
            </button>
            <span className="font-mono text-[11px] text-slate-500">Test Şifresi: admin123</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. MAIN ADMIN DASHBOARD (DARK THEME)
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-accent-500 selection:text-white">
      {/* ÜST DASHBOARD NAVİGASYON BARI */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToStore}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Mağazaya Dön"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg text-white tracking-tight">
                  {SITE_CONFIG.brandName}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-accent-500/20 text-accent-400 border border-accent-500/40">
                  Admin v2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Sipariş Yönetimi & KNT Katalog Kontrolü
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database Connection Status Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs">
              <Database
                className={`w-3.5 h-3.5 ${
                  isSupabaseConfigured() ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
              <span className="text-slate-300">
                {isSupabaseConfigured() ? 'Supabase Bağlı' : 'Yerel Veritabanı Modu'}
              </span>
            </div>

            <button
              type="button"
              onClick={loadOrders}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Verileri Yenile"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingOrders ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 text-xs font-bold transition-colors cursor-pointer"
            >
              Çıkış
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD GÖVDESİ */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* BİLDİRİM TOAST */}
        {saveSuccessMsg && (
          <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-between text-xs font-bold animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{saveSuccessMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setSaveSuccessMsg(null)}
              className="text-emerald-400 hover:text-emerald-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 1. KATALOG & SİPARİŞ ÖZET İSTATİSTİK KARTLARI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Toplam Sipariş</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-sky-400 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              {stats.totalOrders}
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Güncel kayıtlar</span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-rose-500/30 shadow-xl space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between text-rose-300 text-xs font-bold">
              <span>Bekleyen Şasi Kontrolü</span>
              <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <ShieldAlert className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-rose-400">
              {stats.pendingVinChecks}
            </div>
            <div className="text-[11px] text-rose-300/80">
              Eksper onayı bekleyen kritik siparişler
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Toplam Ciro</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">
              {stats.totalRevenue.toLocaleString('tr-TR')} TL
            </div>
            <div className="text-[11px] text-slate-400">
              Veritabanı sipariş toplamı
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>KNT Ürün Kataloğu</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-accent-400 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              1.967 Parça
            </div>
            <div className="text-[11px] text-slate-400">
              Hava, Yağ, Yakıt ve Kabin Filtreleri
            </div>
          </div>
        </div>

        {/* 2. TAB SEÇİCİ */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'bg-accent-500 text-white shadow-lg shadow-accent-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Sipariş Yönetimi & Şasi Teyidi ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'products'
                ? 'bg-accent-500 text-white shadow-lg shadow-accent-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-850'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>KNT Kataloğu (Ürünler)</span>
          </button>
        </div>

        {/* 3. TAB 1: SİPARİŞ YÖNETİMİ SEKME İÇERİĞİ */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Arama ve Durum Filtreleri */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Sipariş no, müşteri adı, telefon veya şasi ile ara..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { key: 'all', label: 'Tümü' },
                  { key: 'vin_check', label: 'Şasi Kontrolünde' },
                  { key: 'shipped', label: 'Kargoda' },
                  { key: 'delivered', label: 'Teslim Edildi' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setStatusFilter(f.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      statusFilter === f.key
                        ? 'bg-slate-700 text-white border border-slate-600'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Siparişler Tablosu */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-850/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-4">Sipariş No</th>
                      <th className="p-4">Müşteri</th>
                      <th className="p-4">Şasi No (VIN)</th>
                      <th className="p-4">Tutar</th>
                      <th className="p-4">Durum</th>
                      <th className="p-4">Tarih</th>
                      <th className="p-4 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-500">
                          {orders.length === 0
                            ? 'Henüz kayıtlı bir sipariş bulunmamaktadır.'
                            : 'Arama kriterinize uygun sipariş bulunamadı.'}
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => (
                        <tr
                          key={ord.id}
                          className="hover:bg-slate-850/50 transition-colors group"
                        >
                          {/* Sipariş No */}
                          <td className="p-4 font-mono font-bold text-white whitespace-nowrap">
                            {ord.order_number}
                          </td>

                          {/* Müşteri Adı & Tel */}
                          <td className="p-4">
                            <div className="font-bold text-white">{ord.customer_name}</div>
                            <div className="text-[11px] text-slate-400">{ord.customer_phone}</div>
                          </td>

                          {/* Şasi No (VIN) */}
                          <td className="p-4">
                            {ord.vin_number ? (
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">
                                  {ord.vin_number}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyVin(ord.vin_number!)}
                                  className="p-1 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                                  title="Şasiyi Kopyala"
                                >
                                  {copiedVin === ord.vin_number ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-500 text-[11px] italic">
                                Belirtilmedi
                              </span>
                            )}
                          </td>

                          {/* Tutar */}
                          <td className="p-4 font-bold text-white whitespace-nowrap">
                            {Number(ord.total_amount).toLocaleString('tr-TR')} TL
                          </td>

                          {/* Durum Rozeti */}
                          <td className="p-4 whitespace-nowrap">{getStatusBadge(ord.status)}</td>

                          {/* Tarih */}
                          <td className="p-4 text-slate-400 text-[11px] whitespace-nowrap">
                            {new Date(ord.created_at).toLocaleDateString('tr-TR', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>

                          {/* Hızlı Aksiyonlar */}
                          <td className="p-4 text-right whitespace-nowrap space-x-1.5">
                            {/* Hızlı Şasi Onayla / Kargola Butonları */}
                            {ord.status === 'vin_check' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(ord.id, 'shipped')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1"
                                title="Şasiyi onayla ve kargoya aktar"
                              >
                                <Check className="w-3 h-3" />
                                <span>Şasi Teyit Et</span>
                              </button>
                            )}

                            {ord.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(ord.id, 'shipped')}
                                className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1"
                              >
                                <Truck className="w-3 h-3" />
                                <span>Kargola</span>
                              </button>
                            )}

                            {ord.status === 'shipped' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(ord.id, 'delivered')}
                                className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Teslim Et</span>
                              </button>
                            )}

                            {/* Detay Görüntüle */}
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(ord)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                              title="Sipariş Detayı"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. TAB 2: GERÇEK KNT ÜRÜN KATALOĞU SEKME İÇERİĞİ */}
        {activeTab === 'products' && <AdminProductsTab />}
      </main>

      {/* 5. SİPARİŞ VE ŞASİ DETAY MODALI (DRAWER / MODAL) */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-6 animate-in zoom-in-95">
            {/* Modal Üst Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center">
                  <FileSearch className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Sipariş & Şasi Eksper İncelemesi
                  </h3>
                  <span className="font-mono text-xs text-slate-400">
                    {selectedOrder.order_number}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Müşteri ve Teslimat Bilgileri */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1">
                <div className="text-slate-400 uppercase font-bold text-[10px]">Müşteri</div>
                <div className="font-bold text-white text-sm">{selectedOrder.customer_name}</div>
                <div className="text-slate-300">{selectedOrder.customer_phone}</div>
                <div className="text-slate-400">{selectedOrder.customer_email}</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-850 border border-slate-800 space-y-1">
                <div className="text-slate-400 uppercase font-bold text-[10px]">Teslimat Adresi</div>
                <div className="text-slate-200 leading-relaxed">
                  {selectedOrder.shipping_address}
                </div>
              </div>
            </div>

            {/* Şasi (VIN) Numarası & Eksper Doğrulama Kartı */}
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <span>Ruhsat Şasi Numarası (VIN)</span>
                </div>
                {selectedOrder.vin_number && (
                  <button
                    type="button"
                    onClick={() => handleCopyVin(selectedOrder.vin_number!)}
                    className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    {copiedVin === selectedOrder.vin_number ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="font-mono text-base sm:text-lg font-black tracking-widest text-white bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
                {selectedOrder.vin_number || 'Şasi Numarası Girilmedi'}
              </div>

              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Şasi Bilgisi: Ruhsattaki 17 haneli VIN kaydı</span>
                <span className="text-emerald-400 font-semibold">VIN Kaydı</span>
              </div>
            </div>

            {/* Siparişteki Ürünler */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Siparişteki Ürünler
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {Array.isArray(selectedOrder.items) &&
                  selectedOrder.items.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-850 border border-slate-800 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-bold text-white">
                        <span>{item.packageTitle || item.productName || 'Ürün'}</span>
                        <span className="text-accent-400">
                          {Number(item.unitPrice * (item.quantity || 1)).toLocaleString('tr-TR')} TL
                        </span>
                      </div>
                      {item.sku && (
                        <div className="text-[11px] text-slate-400 font-mono">
                          SKU: {item.sku} {item.mannCode && `· Ref: ${item.mannCode}`}
                        </div>
                      )}
                      {item.vehicle && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Car className="w-3 h-3 text-accent-500" />
                          <span>{item.vehicle}</span>
                        </div>
                      )}
                      {item.oil && (
                        <div className="text-[11px] text-slate-300">Motor Yağı: {item.oil}</div>
                      )}
                      {Array.isArray(item.addons) && item.addons.length > 0 && (
                        <div className="text-[11px] text-emerald-400 pt-1 border-t border-slate-800/80">
                          Dahil Eklentiler: {item.addons.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* Tutar & Hızlı Durum Butonları */}
            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400">Toplam Sipariş Tutarı</div>
                <div className="text-xl font-black text-emerald-400">
                  {Number(selectedOrder.total_amount).toLocaleString('tr-TR')} TL
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedOrder.status !== 'delivered' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'delivered')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Teslim Edildi İşaretle</span>
                  </button>
                )}

                {selectedOrder.status === 'vin_check' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'shipped')}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Şasi Onaylı Kargoya Ver</span>
                  </button>
                )}

                {selectedOrder.status === 'delivered' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'vin_check')}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Geri Al</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
