import { dbService, isSupabaseConfigured } from '@/lib/supabase';
import type { VehicleBrand, VehicleModel, VehicleEngine } from '@/types/vehicle';
import type {
  VehicleRow,
  BrandRow,
  ModelRow,
  ProductRow,
  VehicleProductRow,
  VehicleFitmentWithProduct,
} from '@/types/database';

/**
 * In-memory caches to prevent redundant network/disk calls during session
 */
let brandsCache: VehicleBrand[] | null = null;
const modelsByBrandCache = new Map<string, VehicleModel[]>();
const vehiclesByModelCache = new Map<string, VehicleRow[]>();
const vehicleProductsCache = new Map<string, CatalogVehicleProduct[]>();

// Lazy-loaded offline catalog datasets
let localBrandsPromise: Promise<BrandRow[]> | null = null;
let localModelsPromise: Promise<ModelRow[]> | null = null;
let localVehiclesPromise: Promise<VehicleRow[]> | null = null;
let localProductsPromise: Promise<ProductRow[]> | null = null;
let localVehicleProductsPromise: Promise<VehicleProductRow[]> | null = null;

async function getLocalBrands(): Promise<BrandRow[]> {
  if (!localBrandsPromise) {
    localBrandsPromise = import('@/data/catalog/brands.json').then(
      (m) => m.default as unknown as BrandRow[]
    );
  }
  return localBrandsPromise;
}

async function getLocalModels(): Promise<ModelRow[]> {
  if (!localModelsPromise) {
    localModelsPromise = import('@/data/catalog/models.json').then(
      (m) => m.default as unknown as ModelRow[]
    );
  }
  return localModelsPromise;
}

async function getLocalVehicles(): Promise<VehicleRow[]> {
  if (!localVehiclesPromise) {
    localVehiclesPromise = import('@/data/catalog/vehicles.json').then(
      (m) => m.default as unknown as VehicleRow[]
    );
  }
  return localVehiclesPromise;
}

async function getLocalProducts(): Promise<ProductRow[]> {
  if (!localProductsPromise) {
    localProductsPromise = import('@/data/catalog/products.json').then(
      (m) => m.default as unknown as ProductRow[]
    );
  }
  return localProductsPromise;
}

async function getLocalVehicleProducts(): Promise<VehicleProductRow[]> {
  if (!localVehicleProductsPromise) {
    localVehicleProductsPromise = import('@/data/catalog/vehicle_products.json').then(
      (m) => m.default as unknown as VehicleProductRow[]
    );
  }
  return localVehicleProductsPromise;
}

/**
 * Normalizes fuel type strings to match VehicleEngine union
 */
function normalizeFuelType(raw: string | null | undefined): 'diesel' | 'gasoline' | 'hybrid' | 'electric' {
  if (!raw) return 'gasoline';
  const lower = raw.toLowerCase().trim();
  if (lower.includes('diesel') || lower.includes('dizel')) return 'diesel';
  if (lower.includes('electric') || lower.includes('elektrik')) return 'electric';
  if (lower.includes('hybrid') || lower.includes('hibrit')) return 'hybrid';
  return 'gasoline';
}

/**
 * Generates an array of discrete years between start and end (inclusive)
 */
function generateYearRange(start?: number | null, end?: number | null): number[] {
  const currentYear = new Date().getFullYear();
  const yStart = start || 2000;
  const yEnd = end || Math.max(currentYear, yStart);
  const years: number[] = [];
  for (let y = yEnd; y >= yStart; y--) {
    years.push(y);
  }
  return years;
}

/**
 * 1. Fetch All Catalog Brands
 * Priority: Supabase (if configured) -> data/catalog/brands.json
 */
export async function fetchCatalogBrands(): Promise<VehicleBrand[]> {
  if (brandsCache && brandsCache.length > 0) {
    return brandsCache;
  }

  // A. Try Remote Supabase
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await dbService.getBrands();
      if (!error && data && data.length > 0) {
        brandsCache = (data as BrandRow[])
          .map((b) => ({
            id: b.id,
            name: b.name,
            slug: b.slug,
            logoUrl: b.logo_url || undefined,
            isPopular: b.is_popular ?? false,
          }))
          .sort((a, b) => {
            if (a.isPopular && !b.isPopular) return -1;
            if (!a.isPopular && b.isPopular) return 1;
            return a.name.localeCompare(b.name, 'tr');
          });
        return brandsCache;
      }
      console.warn('[CatalogService] Supabase brands query returned empty or error, falling back to local catalog.');
    } catch (err) {
      console.warn('[CatalogService] Supabase query exception, falling back to local catalog:', err);
    }
  }

  // B. Fallback to Local Catalog JSON (All 96 KNT brands)
  try {
    const rawBrands = await getLocalBrands();
    if (rawBrands && rawBrands.length > 0) {
      brandsCache = rawBrands
        .map((b) => ({
          id: b.id,
          name: b.name,
          slug: b.slug,
          logoUrl: b.logo_url || undefined,
          isPopular: b.is_popular ?? false,
        }))
        .sort((a, b) => {
          if (a.isPopular && !b.isPopular) return -1;
          if (!a.isPopular && b.isPopular) return 1;
          return a.name.localeCompare(b.name, 'tr');
        });
      return brandsCache;
    }
  } catch (err) {
    console.error('[CatalogService] Local brands JSON load failed:', err);
  }

  // C. Fallback: No demo brands, return empty array
  brandsCache = [];
  return brandsCache;
}

/**
 * 2. Fetch Models for a Brand
 * Priority: Supabase (if configured) -> data/catalog/models.json
 */
export async function fetchCatalogModels(brandId: string): Promise<VehicleModel[]> {
  if (!brandId) return [];

  const cached = modelsByBrandCache.get(brandId);
  if (cached) return cached;

  // A. Try Remote Supabase
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await dbService.getModels(brandId);
      if (!error && data && data.length > 0) {
        const models = (data as ModelRow[])
          .map((m) => ({
            id: m.id,
            name: m.name,
            slug: m.slug,
            brandId: m.brand_id,
            yearStart: m.year_start,
            yearEnd: m.year_end,
            years: generateYearRange(m.year_start, m.year_end),
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'tr'));

        modelsByBrandCache.set(brandId, models);
        return models;
      }
    } catch (err) {
      console.warn('[CatalogService] Supabase models query error, falling back to local catalog:', err);
    }
  }

  // B. Fallback to Local Catalog JSON (1,255 KNT models)
  try {
    const rawModels = await getLocalModels();
    const matched = rawModels.filter((m) => m.brand_id === brandId);
    if (matched && matched.length > 0) {
      const models = matched
        .map((m) => ({
          id: m.id,
          name: m.name,
          slug: m.slug,
          brandId: m.brand_id,
          yearStart: m.year_start,
          yearEnd: m.year_end,
          years: generateYearRange(m.year_start, m.year_end),
        }))
        .sort((a, b) => a.name.localeCompare(b.name, 'tr'));

      modelsByBrandCache.set(brandId, models);
      return models;
    }
  } catch (err) {
    console.error('[CatalogService] Local models JSON load failed:', err);
  }

  // C. Fallback: No demo models, return empty array
  modelsByBrandCache.set(brandId, []);
  return [];
}

/**
 * 3. Fetch Vehicles (variants) for a Model
 * Priority: Supabase (if configured) -> data/catalog/vehicles.json
 */
export async function fetchCatalogVehiclesByModel(modelId: string): Promise<VehicleRow[]> {
  if (!modelId) return [];

  const cached = vehiclesByModelCache.get(modelId);
  if (cached) return cached;

  // A. Try Remote Supabase
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await dbService.getVehiclesByModel(modelId);
      if (!error && data && data.length > 0) {
        vehiclesByModelCache.set(modelId, data as VehicleRow[]);
        return data as VehicleRow[];
      }
    } catch (err) {
      console.warn('[CatalogService] Supabase vehicles query error, falling back to local catalog:', err);
    }
  }

  // B. Fallback to Local Catalog JSON (8,173 KNT vehicles)
  try {
    const rawVehicles = await getLocalVehicles();
    const matched = rawVehicles.filter((v) => v.model_id === modelId);
    if (matched && matched.length > 0) {
      vehiclesByModelCache.set(modelId, matched);
      return matched;
    }
  } catch (err) {
    console.warn('[CatalogService] Local vehicles JSON load failed:', err);
  }

  return [];
}

/**
 * 4. Derive Available Production Years for a Model
 * Extracted dynamically from all vehicle variants for that model
 */
export async function fetchCatalogYears(modelId: string, modelFallback?: VehicleModel): Promise<number[]> {
  if (!modelId) return [];

  const vehicles = await fetchCatalogVehiclesByModel(modelId);

  const yearSet = new Set<number>();
  const currentYear = new Date().getFullYear();

  if (vehicles.length > 0) {
    for (const v of vehicles) {
      const yStart = v.year_start || 2005;
      const yEnd = v.year_end || Math.max(currentYear, yStart);
      for (let y = yStart; y <= yEnd; y++) {
        yearSet.add(y);
      }
    }
  }

  // If vehicle variants didn't have year bounds, check model's own yearStart/yearEnd
  if (yearSet.size === 0 && modelFallback) {
    if (modelFallback.years && modelFallback.years.length > 0) {
      return [...modelFallback.years].sort((a, b) => b - a);
    }
    if (modelFallback.yearStart) {
      const yEnd = modelFallback.yearEnd || currentYear;
      for (let y = modelFallback.yearStart; y <= yEnd; y++) {
        yearSet.add(y);
      }
    }
  }


  const sorted = Array.from(yearSet).sort((a, b) => b - a); // Newest first
  return sorted.length > 0 ? sorted : [2024, 2023, 2022, 2021, 2020];
}

/**
 * 5. Fetch Engine / Variant Options for Model & Selected Year
 * Maps matching VehicleRow to VehicleEngine with Supabase vehicle_id as engine.id
 */
export async function fetchCatalogEngines(modelId: string, year: number): Promise<VehicleEngine[]> {
  if (!modelId) return [];

  const vehicles = await fetchCatalogVehiclesByModel(modelId);

  if (vehicles.length > 0) {
    // Filter variants that match the selected production year
    let matching = vehicles.filter((v) => {
      const matchesStart = v.year_start === null || v.year_start <= year;
      const matchesEnd = v.year_end === null || v.year_end >= year;
      return matchesStart && matchesEnd;
    });

    // If exact year filter returns none, fallback to all model variants to avoid dead-ends
    if (matching.length === 0) {
      matching = vehicles;
    }

    return matching.map((v) => {
      const hp = v.power_hp ? Math.round(v.power_hp) : 0;
      const name = `${v.variant}${hp > 0 ? ` (${hp} HP)` : ''}`;

      return {
        id: v.id, // REAL SUPABASE VEHICLE UUID
        vehicleId: v.id,
        name: name,
        fuelType: normalizeFuelType(v.fuel_type),
        powerHp: hp,
        engineCode: v.engine_code || undefined,
        oilCapacity: v.oil_capacity || undefined,
        oilViscosity: v.oil_viscosity || undefined,
        compatibleYears: generateYearRange(v.year_start, v.year_end),
        modelId: v.model_id,
      };
    });
  }

  // Fallback: No demo engines, return empty array
  return [];
}

/**
 * 6. Fetch a single vehicle variant by vehicle_id
 */
export async function fetchCatalogVehicleById(vehicleId: string): Promise<VehicleRow | null> {
  if (!vehicleId) return null;

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await dbService.getVehicleById(vehicleId);
      if (!error && data) {
        return data as VehicleRow;
      }
    } catch (err) {
      console.warn('[CatalogService] Supabase getVehicleById error:', err);
    }
  }

  try {
    const rawVehicles = await getLocalVehicles();
    const found = rawVehicles.find((v) => v.id === vehicleId);
    return found || null;
  } catch (err) {
    console.warn('[CatalogService] Local getVehicleById error:', err);
    return null;
  }
}

/**
 * Frontend representation of a KNT catalog product with vehicle fitment metadata
 */
export interface CatalogVehicleProduct {
  id: string; // product ID (UUID)
  sku: string; // e.g. "KNT-HF-00019"
  mannCode: string | null; // e.g. "C 22 035"
  category: string; // real KNT category
  brand: string; // "KNT"
  name: string; // "KNT Hava Filtresi (C 22 035)"
  description: string | null;
  basePrice: number;
  inStock: boolean;
  stockQuantity: number;
  fitmentId?: string; // vehicle_products.id
  fitmentRole?: string; // "air", "oil", etc.
  position?: number; // 1, 2, ...
  fitmentNotes?: string | null;
  isPrimary?: boolean;
}

export interface CatalogCategoryGroup {
  id: string;
  title: string;
  description: string;
  badge: string;
  categories: string[];
  products: CatalogVehicleProduct[];
}

export const REAL_CATEGORY_LABELS: Record<string, string> = {
  air_filter: 'Hava Filtresi',
  oil_filter: 'Yağ Filtresi',
  fuel_filter: 'Yakıt Filtresi',
  cabin_particulate: 'Standart Polen Filtresi',
  cabin_carbon: 'Karbonlu Polen Filtresi',
  cabin_bio: 'Biyo-Fonksiyonel Polen Filtresi',
  cabin_other: 'Özel Kabin Filtresi',
  maintenance_set: 'Bakım Filtre Seti',
};

export const CATEGORY_DEFINITIONS = [
  {
    id: 'air',
    title: 'Hava Filtresi',
    description: 'Motorun temiz hava emişini sağlayan yanma odası koruma filtreleri',
    badge: 'Hava Emiş',
    categories: ['air_filter'],
  },
  {
    id: 'oil',
    title: 'Yağ Filtresi',
    description: 'Motor yağındaki aşınma partikülleri ve tortuları süzen yağlama filtreleri',
    badge: 'Motor Yağlama',
    categories: ['oil_filter'],
  },
  {
    id: 'fuel',
    title: 'Yakıt Filtresi',
    description: 'Enjektör ve yakıt pompasını koruyan yüksek verimli yakıt filtreleri',
    badge: 'Yakıt Sistemi',
    categories: ['fuel_filter'],
  },
  {
    id: 'cabin',
    title: 'Kabin / Polen Filtresi',
    description: 'Araç içi havalandırma, klima, polen, toz ve alerjen tutucu kabin filtreleri',
    badge: 'Klima & Konfor',
    categories: ['cabin_particulate', 'cabin_carbon', 'cabin_bio', 'cabin_other'],
  },
];

export function groupCatalogProducts(products: CatalogVehicleProduct[]): CatalogCategoryGroup[] {
  return CATEGORY_DEFINITIONS.map((def) => {
    const groupProducts = products.filter((p) => def.categories.includes(p.category));
    return {
      ...def,
      products: groupProducts,
    };
  }).filter((group) => group.products.length > 0);
}

const CATEGORY_SORT_ORDER: Record<string, number> = {
  air_filter: 1,
  oil_filter: 2,
  fuel_filter: 3,
  cabin_particulate: 4,
  cabin_carbon: 5,
  cabin_bio: 6,
  cabin_other: 7,
  maintenance_set: 8,
};

/**
 * 7. Fetch KNT Products Compatible with a Vehicle
 * Queries vehicle_products -> products for given vehicleId.
 * Deduplicates by product.id and sorts deterministically.
 */
export async function fetchCatalogProductsByVehicle(vehicleId: string): Promise<CatalogVehicleProduct[]> {
  if (!vehicleId) return [];

  // Dedicated cache keyed by vehicleId to prevent cross-vehicle contamination
  const cached = vehicleProductsCache.get(vehicleId);
  if (cached) {
    return cached;
  }

  // A. Try Remote Supabase
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await dbService.getVehicleFitments(vehicleId);
      if (!error && data && data.length > 0) {
        const productMap = new Map<string, CatalogVehicleProduct>();

        for (const row of data as VehicleFitmentWithProduct[]) {
          const prod = row.product;
          if (!prod) continue;

          // AŞAMA 11: Müşteri tarafında KNT bakım setleri şimdilik gizlenir
          if (prod.category === 'maintenance_set' || row.fitment_role === 'set') {
            continue;
          }

          if (!productMap.has(prod.id)) {
            productMap.set(prod.id, {
              id: prod.id,
              sku: prod.sku,
              mannCode: prod.mann_code,
              category: prod.category,
              brand: prod.brand,
              name: prod.name,
              description: prod.description,
              basePrice: prod.base_price,
              inStock: prod.in_stock,
              stockQuantity: prod.stock_quantity,
              fitmentId: row.id,
              fitmentRole: row.fitment_role,
              position: row.position,
              fitmentNotes: row.fitment_notes,
              isPrimary: row.is_primary,
            });
          }
        }

        const sorted = Array.from(productMap.values()).sort((a, b) => {
          const catA = CATEGORY_SORT_ORDER[a.category] || 99;
          const catB = CATEGORY_SORT_ORDER[b.category] || 99;
          if (catA !== catB) return catA - catB;
          const posA = a.position ?? 99;
          const posB = b.position ?? 99;
          if (posA !== posB) return posA - posB;
          return a.sku.localeCompare(b.sku);
        });

        vehicleProductsCache.set(vehicleId, sorted);
        return sorted;
      }
    } catch (err) {
      console.warn('[CatalogService] Supabase getVehicleFitments error, falling back to local catalog:', err);
    }
  }

  // B. Fallback to Local Catalog JSON
  try {
    const [allFitments, allProducts] = await Promise.all([
      getLocalVehicleProducts(),
      getLocalProducts(),
    ]);

    const matchingFitments = allFitments.filter((f) => f.vehicle_id === vehicleId);
    if (matchingFitments.length > 0) {
      const productLookup = new Map<string, ProductRow>();
      for (const p of allProducts) {
        productLookup.set(p.id, p);
      }

      const productMap = new Map<string, CatalogVehicleProduct>();

      for (const f of matchingFitments) {
        // AŞAMA 11: Müşteri tarafında KNT bakım setleri şimdilik gizlenir
        if (f.fitment_role === 'set') continue;

        const prod = productLookup.get(f.product_id);
        if (!prod) continue;

        if (prod.category === 'maintenance_set') continue;

        if (!productMap.has(prod.id)) {
          productMap.set(prod.id, {
            id: prod.id,
            sku: prod.sku,
            mannCode: prod.mann_code,
            category: prod.category,
            brand: prod.brand,
            name: prod.name,
            description: prod.description,
            basePrice: prod.base_price,
            inStock: prod.in_stock,
            stockQuantity: prod.stock_quantity,
            fitmentId: f.id,
            fitmentRole: f.fitment_role,
            position: f.position,
            fitmentNotes: f.fitment_notes,
            isPrimary: f.is_primary,
          });
        }
      }

      const sorted = Array.from(productMap.values()).sort((a, b) => {
        const catA = CATEGORY_SORT_ORDER[a.category] || 99;
        const catB = CATEGORY_SORT_ORDER[b.category] || 99;
        if (catA !== catB) return catA - catB;
        const posA = a.position ?? 99;
        const posB = b.position ?? 99;
        if (posA !== posB) return posA - posB;
        return a.sku.localeCompare(b.sku);
      });

      vehicleProductsCache.set(vehicleId, sorted);
      return sorted;
    }
  } catch (err) {
    console.warn('[CatalogService] Local vehicle products lookup failed:', err);
  }

  return [];
}

