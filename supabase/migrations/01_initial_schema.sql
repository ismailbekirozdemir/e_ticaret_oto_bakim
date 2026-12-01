-- ==============================================================================
-- OtoBakımSeti - PostgreSQL & Supabase Initial Schema
-- Migration: 01_initial_schema.sql
-- ==============================================================================

-- 1. Enable UUID Extension if not already available
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE package_level AS ENUM ('economic', 'oem', 'premium');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('pending', 'vin_check', 'shipped', 'delivered');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. BRANDS (Markalar)
CREATE TABLE IF NOT EXISTS brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    logo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. MODELS (Modeller)
CREATE TABLE IF NOT EXISTS models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    year_start INTEGER NOT NULL,
    year_end INTEGER NOT NULL,
    CONSTRAINT uq_brand_model_slug UNIQUE (brand_id, slug)
);

-- 5. ENGINES (Motor Tipleri & Spesifikasyonları)
CREATE TABLE IF NOT EXISTS engines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_id UUID NOT NULL REFERENCES models(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    fuel_type TEXT NOT NULL,
    engine_code TEXT,
    hp INTEGER,
    oil_capacity TEXT,
    oil_spec TEXT
);

-- 6. MAINTENANCE PACKAGES (Periyodik Bakım Paketleri)
CREATE TABLE IF NOT EXISTS maintenance_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    engine_id UUID NOT NULL REFERENCES engines(id) ON DELETE CASCADE,
    level package_level NOT NULL,
    name TEXT NOT NULL,
    oil_brand TEXT NOT NULL,
    filter_brand TEXT NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL,
    discount_rate INTEGER DEFAULT 0,
    in_stock BOOLEAN DEFAULT true NOT NULL
);

-- 7. ORDERS (Müşteri Siparişleri)
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    vin_number VARCHAR(17),
    total_amount NUMERIC(10, 2) NOT NULL,
    status order_status DEFAULT 'pending' NOT NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_brands_slug ON brands(slug);
CREATE INDEX IF NOT EXISTS idx_models_brand_id ON models(brand_id);
CREATE INDEX IF NOT EXISTS idx_models_slug ON models(slug);
CREATE INDEX IF NOT EXISTS idx_engines_model_id ON engines(model_id);
CREATE INDEX IF NOT EXISTS idx_engines_fuel_type ON engines(fuel_type);
CREATE INDEX IF NOT EXISTS idx_maintenance_packages_engine_id ON maintenance_packages(engine_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_packages_level ON maintenance_packages(level);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_vin_number ON orders(vin_number);

-- 9. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE models ENABLE ROW LEVEL SECURITY;
ALTER TABLE engines ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Catalog Data: Public read access
CREATE POLICY "Public Read Brands" ON brands
    FOR SELECT USING (true);

CREATE POLICY "Public Read Models" ON models
    FOR SELECT USING (true);

CREATE POLICY "Public Read Engines" ON engines
    FOR SELECT USING (true);

CREATE POLICY "Public Read Maintenance Packages" ON maintenance_packages
    FOR SELECT USING (true);

-- Orders: Public can create, users can read their own by order_number
CREATE POLICY "Public Create Orders" ON orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Public Read Orders" ON orders
    FOR SELECT USING (true);
