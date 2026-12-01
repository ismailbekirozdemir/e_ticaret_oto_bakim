import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database, OrderInsert, OrderRow, ProductRow } from '@/types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

/**
 * Checks whether Supabase environment credentials are validly configured.
 */
export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes('placeholder-project') &&
    !supabaseAnonKey.includes('placeholder-anon-key')
  );
};

if (!isSupabaseConfigured()) {
  console.warn(
    '[Supabase] Ortam değişkenleri (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) henüz gerçek bir Supabase projesine bağlanmadı. Sistem yerel veritabanı şeması ve mock verilerle çalışmaya devam edecektir.'
  );
}

// Fallback URL to prevent client construction crash when unconfigured
const clientUrl = supabaseUrl || 'https://placeholder-project.supabase.co';
const clientKey = supabaseAnonKey || 'placeholder-anon-key';

export const supabase: SupabaseClient<Database> = createClient<Database>(
  clientUrl,
  clientKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

export interface QueryResult<T> {
  data: T | null;
  error: string | null;
}

/**
 * Standard safe query wrapper for error handling and logging.
 */
export async function safeQuery<T>(
  queryPromise: PromiseLike<{ data: T | null; error: any }>
): Promise<QueryResult<T>> {
  try {
    const { data, error } = await queryPromise;
    if (error) {
      console.error('[Supabase Query Error]:', error);
      return {
        data: null,
        error: error.message || 'Veritabanı işlemi sırasında bir hata oluştu.',
      };
    }
    return { data, error: null };
  } catch (err: any) {
    console.error('[Supabase Exception]:', err);
    return {
      data: null,
      error: err?.message || 'Beklenmeyen bir ağ hatası meydana geldi.',
    };
  }
}

/**
 * Database API Service Methods
 */
export const dbService = {
  /**
   * Fetch all vehicle brands
   */
  async getBrands() {
    return safeQuery(
      supabase
        .from('brands')
        .select('*')
        .order('name', { ascending: true })
    );
  },

  /**
   * Fetch models for a given brand
   */
  async getModels(brandId: string) {
    return safeQuery(
      supabase
        .from('models')
        .select('*')
        .eq('brand_id', brandId)
        .order('name', { ascending: true })
    );
  },

  /**
   * Fetch engines for a given model
   */
  async getEngines(modelId: string) {
    return safeQuery(
      supabase
        .from('engines')
        .select('*')
        .eq('model_id', modelId)
        .order('name', { ascending: true })
    );
  },

  /**
   * Fetch maintenance packages for a given engine
   */
  async getPackagesForEngine(engineId: string) {
    return safeQuery(
      supabase
        .from('maintenance_packages')
        .select('*')
        .eq('engine_id', engineId)
        .order('base_price', { ascending: true })
    );
  },

  /**
   * Insert a new customer order into Supabase
   */
  async submitOrder(orderData: OrderInsert): Promise<QueryResult<OrderRow>> {
    return safeQuery(
      supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single()
    );
  },

  /**
   * ADMIN: Fetch all orders sorted by creation date
   */
  async getAllOrders(): Promise<QueryResult<OrderRow[]>> {
    return safeQuery(
      supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
    );
  },

  /**
   * ADMIN: Update an order status
   */
  async updateOrderStatus(
    orderId: string,
    status: Database['public']['Enums']['order_status']
  ): Promise<QueryResult<OrderRow>> {
    return safeQuery(
      supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single()
    );
  },

  /**
   * ADMIN: Fetch all maintenance packages
   */
  async getAllPackages(): Promise<QueryResult<Database['public']['Tables']['maintenance_packages']['Row'][]>> {
    return safeQuery(
      supabase
        .from('maintenance_packages')
        .select('*')
        .order('base_price', { ascending: true })
    );
  },

  /**
   * ADMIN: Update maintenance package price, discount, or stock
   */
  async updatePackage(
    packageId: string,
    updates: Database['public']['Tables']['maintenance_packages']['Update']
  ): Promise<QueryResult<Database['public']['Tables']['maintenance_packages']['Row']>> {
    return safeQuery(
      supabase
        .from('maintenance_packages')
        .update(updates)
        .eq('id', packageId)
        .select()
        .single()
    );
  },

  /**
   * KNT CATALOG: Fetch vehicles for a given model
   */
  async getVehiclesByModel(modelId: string) {
    return safeQuery(
      supabase
        .from('vehicles')
        .select('*')
        .eq('model_id', modelId)
        .order('year_start', { ascending: false })
    );
  },

  /**
   * KNT CATALOG: Fetch a single vehicle by ID
   */
  async getVehicleById(vehicleId: string) {
    return safeQuery(
      supabase
        .from('vehicles')
        .select('*')
        .eq('id', vehicleId)
        .single()
    );
  },

  /**
   * KNT CATALOG: Fetch all fitments and joined product details for a vehicle
   */
  async getVehicleFitments(vehicleId: string) {
    return safeQuery(
      supabase
        .from('vehicle_products')
        .select('*, product:products(*)')
        .eq('vehicle_id', vehicleId)
        .order('position', { ascending: true })
    );
  },

  /**
   * KNT CATALOG: Fetch products directly associated with a vehicle
   */
  async getProductsByVehicle(vehicleId: string) {
    return safeQuery(
      supabase
        .from('vehicle_products')
        .select('product:products(*)')
        .eq('vehicle_id', vehicleId)
    );
  },

  /**
   * KNT CATALOG: Fetch products by category with optional limit
   */
  async getProductsByCategory(category: string, limit = 50) {
    return safeQuery(
      supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .order('sku', { ascending: true })
        .limit(limit)
    );
  },

  /**
   * KNT CATALOG: Fetch a single product by SKU
   */
  async getProductBySku(sku: string) {
    return safeQuery(
      supabase
        .from('products')
        .select('*')
        .eq('sku', sku)
        .single()
    );
  },

  /**
   * KNT CATALOG: Search vehicles by variant or engine code
   */
  async searchVehicles(query: string, limit = 20) {
    const cleanQuery = `%${query.trim()}%`;
    return safeQuery(
      supabase
        .from('vehicles')
        .select('*')
        .or(`variant.ilike.${cleanQuery},engine_code.ilike.${cleanQuery}`)
        .order('variant', { ascending: true })
        .limit(limit)
    );
  },

  /**
   * KNT CATALOG: Search products by SKU, MANN code or name
   */
  async searchProducts(query: string, limit = 20) {
    const cleanQuery = `%${query.trim()}%`;
    return safeQuery(
      supabase
        .from('products')
        .select('*')
        .or(`sku.ilike.${cleanQuery},mann_code.ilike.${cleanQuery},name.ilike.${cleanQuery}`)
        .order('sku', { ascending: true })
        .limit(limit)
    );
  },

  /**
   * KNT CATALOG: Fetch pre-configured maintenance set products for a vehicle
   */
  async getMaintenanceSetsByVehicle(vehicleId: string) {
    return safeQuery(
      supabase
        .from('vehicle_products')
        .select('*, product:products(*)')
        .eq('vehicle_id', vehicleId)
        .eq('fitment_role', 'set')
    );
  },

  /**
   * ADMIN: Fetch paginated KNT products with filtering and search
   */
  async getProductsPaginated(params: {
    page: number;
    pageSize: number;
    search?: string;
    category?: string;
    brand?: string;
  }): Promise<QueryResult<{ products: ProductRow[]; totalCount: number }>> {
    try {
      const { page, pageSize, search, category, brand } = params;
      const from = Math.max(0, (page - 1) * pageSize);
      const to = from + pageSize - 1;

      let query = supabase
        .from('products')
        .select('*', { count: 'exact' });

      if (category && category !== 'all') {
        query = query.eq('category', category);
      }

      if (brand && brand !== 'all') {
        query = query.eq('brand', brand);
      }

      if (search && search.trim()) {
        const cleanTerm = search.replace(/[,()]/g, '').trim();
        if (cleanTerm) {
          query = query.or(
            `name.ilike.*${cleanTerm}*,sku.ilike.*${cleanTerm}*,mann_code.ilike.*${cleanTerm}*`
          );
        }
      }

      query = query.order('sku', { ascending: true }).range(from, to);

      const { data, count, error } = await query;

      if (error) {
        console.error('[Supabase getProductsPaginated Error]:', error);
        return {
          data: null,
          error: error.message || 'Ürünler yüklenirken bir veritabanı hatası oluştu.',
        };
      }

      return {
        data: {
          products: data || [],
          totalCount: count ?? 0,
        },
        error: null,
      };
    } catch (err: any) {
      console.error('[Supabase getProductsPaginated Exception]:', err);
      return {
        data: null,
        error: err?.message || 'Beklenmeyen bir ağ hatası meydana geldi.',
      };
    }
  },

  /**
   * ADMIN: Safely attempt to update a product price with strict validation and server-side RLS enforcement
   */
  async updateProductPrice(
    productId: string,
    newPrice: number
  ): Promise<QueryResult<ProductRow>> {
    // 1. Strict validation
    if (typeof newPrice !== 'number' || isNaN(newPrice) || newPrice <= 0) {
      return {
        data: null,
        error: 'Geçersiz fiyat: Satış fiyatı 0 TL\'den büyük pozitif bir sayı olmalıdır.',
      };
    }

    if (!productId || typeof productId !== 'string') {
      return {
        data: null,
        error: 'Geçersiz ürün kimliği (ID).',
      };
    }

    // 2. Server-side admin authentication and RLS verification
    // Since only client-side sessionStorage is used and no Supabase Auth admin session exists:
    const { data: sessionData } = await supabase.auth.getSession();
    const hasAdminSession = Boolean(sessionData?.session?.user);

    if (!hasAdminSession) {
      return {
        data: null,
        error: 'Güvenlik / Yetkilendirme Hatası: Supabase "products" tablosunda sunucu taraflı UPDATE politikası (RLS) anonim istemcilere kapalıdır. Gerçek bir Supabase Auth admin oturumu ve RLS kuralı bulunmadığından veritabanına kayıt işlemi güvenlik gereği engellendi. Arayüzdeki fiyat değiştirilmedi.',
      };
    }

    // 3. If authenticated session exists, attempt update
    try {
      const { data, error } = await supabase
        .from('products')
        .update({ base_price: newPrice })
        .eq('id', productId)
        .select()
        .single();

      if (error) {
        return {
          data: null,
          error: `Veritabanı Güncelleme Hatası: ${error.message}`,
        };
      }

      if (!data) {
        return {
          data: null,
          error: 'Veritabanı Güncelleme Başarısız: RLS kuralı nedeniyle hiçbir kayıt güncellenmedi.',
        };
      }

      return {
        data,
        error: null,
      };
    } catch (err: any) {
      return {
        data: null,
        error: err?.message || 'Fiyat güncellenirken beklenmeyen bir hata oluştu.',
      };
    }
  },
};

