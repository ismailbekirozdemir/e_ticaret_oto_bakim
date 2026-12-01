-- ==============================================================================
-- OtoBakımSeti - PostgreSQL & Supabase Catalog Architecture Migration
-- Migration: 03_catalog_schema.sql
-- Aşama 9: Araç & Ürün Veri Mimarisi ve Normalizasyonu
-- ==============================================================================

-- 1. Enable UUID Extension if not already available
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. BRANDS (Markalar - Güncelleme & Genişletme)
CREATE TABLE IF NOT EXISTS brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    catalog_name TEXT,
    logo_url TEXT,
    is_popular BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Kolonların mevcut tablolara güvenle eklenmesi (Idempotent)
ALTER TABLE brands ADD COLUMN IF NOT EXISTS catalog_name TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS is_popular BOOLEAN DEFAULT false;

-- 3. MODELS (Modeller - Güncelleme & Genişletme)
CREATE TABLE IF NOT EXISTS models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    year_start INTEGER NOT NULL,
    year_end INTEGER,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_brand_model_slug UNIQUE (brand_id, slug)
);

-- Üretimi devam eden modeller için year_end kolonunun nullable yapılması
ALTER TABLE models ALTER COLUMN year_end DROP NOT NULL;
ALTER TABLE models ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL;

-- 4. VEHICLES (Araç Motor & Varyant Uygulamaları)
CREATE TABLE IF NOT EXISTS vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_id UUID NOT NULL REFERENCES models(id) ON DELETE CASCADE,
    variant TEXT NOT NULL,
    engine_code TEXT,
    fuel_type TEXT NOT NULL DEFAULT 'unknown',
    power_kw NUMERIC(6,1),
    power_hp NUMERIC(6,1),
    year_start INTEGER,
    year_end INTEGER,
    prod_years_raw TEXT NOT NULL,
    oil_capacity TEXT,
    oil_viscosity TEXT,
    oil_spec TEXT,
    catalog_page TEXT,
    pdf_page TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. PRODUCTS (Tekil Ürünler & Parçalar)
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku TEXT UNIQUE NOT NULL,
    mann_code TEXT,
    category TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT 'KNT',
    name TEXT NOT NULL,
    description TEXT,
    base_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    in_stock BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. VEHICLE_PRODUCTS (Fitment / Uyumluluk Junction Tablosu)
CREATE TABLE IF NOT EXISTS vehicle_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    fitment_role TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 1,
    fitment_notes TEXT,
    is_primary BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_vehicle_product_role UNIQUE (vehicle_id, product_id, fitment_role, position)
);

-- 7. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_brands_catalog_name ON brands(catalog_name);
CREATE INDEX IF NOT EXISTS idx_models_brand_id ON models(brand_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_model_id ON vehicles(model_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_engine_code ON vehicles(engine_code);
CREATE INDEX IF NOT EXISTS idx_vehicles_fuel_type ON vehicles(fuel_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_year_start ON vehicles(year_start);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_mann_code ON products(mann_code);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON products(in_stock);
CREATE INDEX IF NOT EXISTS idx_vehicle_products_vehicle_id ON vehicle_products(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_products_product_id ON vehicle_products(product_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_products_fitment_role ON vehicle_products(fitment_role);

-- 8. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_products ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'vehicles' AND policyname = 'Public Read Vehicles'
    ) THEN
        CREATE POLICY "Public Read Vehicles" ON vehicles FOR SELECT USING (true);
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'Public Read Products'
    ) THEN
        CREATE POLICY "Public Read Products" ON products FOR SELECT USING (true);
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'vehicle_products' AND policyname = 'Public Read Vehicle Products'
    ) THEN
        CREATE POLICY "Public Read Vehicle Products" ON vehicle_products FOR SELECT USING (true);
    END IF;
END $$;
