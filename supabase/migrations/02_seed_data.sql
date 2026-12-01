-- ==============================================================================
-- OtoBakımSeti - PostgreSQL & Supabase Seed Data
-- Migration: 02_seed_data.sql
-- ==============================================================================

-- 1. SEED BRANDS (Markalar)
INSERT INTO brands (id, name, slug, logo_url)
VALUES
    ('b1111111-1111-1111-1111-111111111111', 'Renault', 'renault', '/images/brands/renault.svg'),
    ('b2222222-2222-2222-2222-222222222222', 'Volkswagen', 'volkswagen', '/images/brands/volkswagen.svg'),
    ('b3333333-3333-3333-3333-333333333333', 'Fiat', 'fiat', '/images/brands/fiat.svg'),
    ('b4444444-4444-4444-4444-444444444444', 'Ford', 'ford', '/images/brands/ford.svg')
ON CONFLICT (slug) DO UPDATE 
SET name = EXCLUDED.name, logo_url = EXCLUDED.logo_url;

-- 2. SEED MODELS (Modeller)
INSERT INTO models (id, brand_id, name, slug, year_start, year_end)
VALUES
    -- Renault Models
    ('m1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'Megane IV', 'megane-4', 2016, 2024),
    ('m1111111-1111-1111-1111-111111111112', 'b1111111-1111-1111-1111-111111111111', 'Clio V', 'clio-5', 2019, 2025),
    
    -- Volkswagen Models
    ('m2222222-2222-2222-2222-222222222221', 'b2222222-2222-2222-2222-222222222222', 'Golf VII', 'golf-7', 2012, 2020),
    ('m2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'Passat B8', 'passat-b8', 2014, 2023),

    -- Fiat Models
    ('m3333333-3333-3333-3333-333333333331', 'b3333333-3333-3333-3333-333333333333', 'Egea (Sedan/HB/Cross)', 'egea', 2015, 2025),

    -- Ford Models
    ('m4444444-4444-4444-4444-444444444441', 'b4444444-4444-4444-4444-444444444444', 'Focus III', 'focus-3', 2011, 2018),
    ('m4444444-4444-4444-4444-444444444442', 'b4444444-4444-4444-4444-444444444444', 'Tourneo Courier', 'courier', 2014, 2024)
ON CONFLICT (brand_id, slug) DO UPDATE
SET name = EXCLUDED.name, year_start = EXCLUDED.year_start, year_end = EXCLUDED.year_end;

-- 3. SEED ENGINES (Motor Tipleri & Spesifikasyonları)
INSERT INTO engines (id, model_id, name, fuel_type, engine_code, hp, oil_capacity, oil_spec)
VALUES
    -- Renault Megane IV Engines
    ('e1111111-1111-1111-1111-111111111111', 'm1111111-1111-1111-1111-111111111111', '1.5 dCi (110 HP)', 'diesel', 'K9K 656 / 657', 110, '4.8 Litre', '5W-30 RN0720'),
    ('e1111111-1111-1111-1111-111111111112', 'm1111111-1111-1111-1111-111111111111', '1.5 Blue dCi (115 HP)', 'diesel', 'K9K 872', 115, '4.8 Litre', '5W-30 RN17'),
    ('e1111111-1111-1111-1111-111111111113', 'm1111111-1111-1111-1111-111111111111', '1.3 TCe GPF (140 HP)', 'gasoline', 'H5Ht', 140, '5.5 Litre', '5W-30 RN17'),
    ('e1111111-1111-1111-1111-111111111114', 'm1111111-1111-1111-1111-111111111111', '1.6 16V (115 HP)', 'gasoline', 'H4M', 115, '4.3 Litre', '5W-40 RN0700'),

    -- Renault Clio V Engines
    ('e1111111-1111-1111-1111-111111111121', 'm1111111-1111-1111-1111-111111111112', '1.0 TCe (90 / 100 HP)', 'gasoline', 'H4Dt', 100, '4.1 Litre', '5W-30 RN17'),
    ('e1111111-1111-1111-1111-111111111122', 'm1111111-1111-1111-1111-111111111112', '1.0 SCe (65 / 72 HP)', 'gasoline', 'B4D', 72, '3.1 Litre', '5W-30 RN17'),

    -- Volkswagen Golf VII Engines
    ('e2222222-2222-2222-2222-222222222211', 'm2222222-2222-2222-2222-222222222221', '1.6 TDI (105 HP)', 'diesel', 'CLHA', 105, '4.6 Litre', '5W-30 504.00/507.00'),
    ('e2222222-2222-2222-2222-222222222212', 'm2222222-2222-2222-2222-222222222221', '1.6 TDI (115 HP)', 'diesel', 'DDYA / CRKB', 115, '4.6 Litre', '5W-30 504.00/507.00'),
    ('e2222222-2222-2222-2222-222222222213', 'm2222222-2222-2222-2222-222222222221', '1.4 TSI (125 / 150 HP)', 'gasoline', 'CZCA / CZEA', 125, '4.0 Litre', '5W-30 504.00/507.00'),
    ('e2222222-2222-2222-2222-222222222214', 'm2222222-2222-2222-2222-222222222221', '1.0 TSI (110 / 115 HP)', 'gasoline', 'CHZD / DKRF', 115, '4.0 Litre', '0W-20 508.00 / 5W-30'),

    -- Volkswagen Passat B8 Engines
    ('e2222222-2222-2222-2222-222222222221', 'm2222222-2222-2222-2222-222222222222', '1.6 TDI (120 HP)', 'diesel', 'DCXA / DCZA', 120, '4.6 Litre', '5W-30 504.00/507.00'),
    ('e2222222-2222-2222-2222-222222222222', 'm2222222-2222-2222-2222-222222222222', '2.0 TDI (150 / 190 HP)', 'diesel', 'CRLB / DFCA', 150, '4.7 Litre', '5W-30 504.00/507.00'),

    -- Fiat Egea Engines
    ('e3333333-3333-3333-3333-333333333311', 'm3333333-3333-3333-3333-333333333331', '1.3 MultiJet II (95 HP)', 'diesel', '199B1000 / 46344297', 95, '3.2 Litre', '5W-30 / 0W-30 Selenia'),
    ('e3333333-3333-3333-3333-333333333312', 'm3333333-3333-3333-3333-333333333331', '1.6 MultiJet II (120 / 130 HP)', 'diesel', '55260384 / 55280444', 120, '4.8 Litre', '0W-30 / 5W-30 C2'),
    ('e3333333-3333-3333-3333-333333333313', 'm3333333-3333-3333-3333-333333333331', '1.4 Fire 16V (95 HP)', 'gasoline', '843A1000', 95, '2.95 Litre', '5W-40 C3'),

    -- Ford Focus III Engines
    ('e4444444-4444-4444-4444-444444444411', 'm4444444-4444-4444-4444-444444444441', '1.6 TDCi (95 / 115 HP)', 'diesel', 'T1DB / T3DA', 115, '3.8 Litre', '5W-30 WSS-M2C913-C/D'),
    ('e4444444-4444-4444-4444-444444444412', 'm4444444-4444-4444-4444-444444444441', '1.5 TDCi (120 HP)', 'diesel', 'XXDB / XWDA', 120, '3.85 Litre', '0W-30 WSS-M2C950-A'),

    -- Ford Tourneo Courier Engines
    ('e4444444-4444-4444-4444-444444444421', 'm4444444-4444-4444-4444-444444444442', '1.5 TDCi (75 / 100 HP)', 'diesel', 'UGJC / XVCA', 75, '3.85 Litre', '0W-30 WSS-M2C950-A')
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name, engine_code = EXCLUDED.engine_code, hp = EXCLUDED.hp, oil_capacity = EXCLUDED.oil_capacity, oil_spec = EXCLUDED.oil_spec;

-- 4. SEED MAINTENANCE PACKAGES (3 Paket Seviyesi: Economic, OEM, Premium)
-- Popüler motorlar için örnek paket tanımları
INSERT INTO maintenance_packages (id, engine_id, level, name, oil_brand, filter_brand, base_price, discount_rate, in_stock)
VALUES
    -- Renault Megane IV 1.5 dCi Paketleri
    ('p1111111-1111-1111-1111-111111111111', 'e1111111-1111-1111-1111-111111111111', 'economic', 'Renault Megane IV 1.5 dCi Ekonomik Paket', 'Shell', 'Filtron', 2190.00, 15, true),
    ('p1111111-1111-1111-1111-111111111112', 'e1111111-1111-1111-1111-111111111111', 'oem', 'Renault Megane IV 1.5 dCi Standart OEM Paket', 'Castrol', 'Bosch', 2890.00, 18, true),
    ('p1111111-1111-1111-1111-111111111113', 'e1111111-1111-1111-1111-111111111111', 'premium', 'Renault Megane IV 1.5 dCi Premium Performans Paketi', 'Motul', 'Mann Filter', 3490.00, 20, true),

    -- Volkswagen Golf VII 1.6 TDI Paketleri
    ('p2222222-2222-2222-2222-222222222211', 'e2222222-2222-2222-2222-222222222212', 'economic', 'VW Golf VII 1.6 TDI Ekonomik Paket', 'Shell', 'Filtron', 2250.00, 15, true),
    ('p2222222-2222-2222-2222-222222222212', 'e2222222-2222-2222-2222-222222222212', 'oem', 'VW Golf VII 1.6 TDI Standart OEM Paket', 'Castrol', 'Bosch', 2950.00, 18, true),
    ('p2222222-2222-2222-2222-222222222213', 'e2222222-2222-2222-2222-222222222212', 'premium', 'VW Golf VII 1.6 TDI Premium Performans Paketi', 'Motul', 'Mann Filter', 3590.00, 20, true),

    -- Fiat Egea 1.3 Multijet Paketleri
    ('p3333333-3333-3333-3333-333333333311', 'e3333333-3333-3333-3333-333333333311', 'economic', 'Fiat Egea 1.3 Multijet Ekonomik Paket', 'Shell', 'Filtron', 1980.00, 15, true),
    ('p3333333-3333-3333-3333-333333333312', 'e3333333-3333-3333-3333-333333333311', 'oem', 'Fiat Egea 1.3 Multijet Standart OEM Paket', 'Selenia', 'Bosch', 2550.00, 18, true),
    ('p3333333-3333-3333-3333-333333333313', 'e3333333-3333-3333-3333-333333333311', 'premium', 'Fiat Egea 1.3 Multijet Premium Paket', 'Motul', 'Mann Filter', 3150.00, 20, true),

    -- Ford Focus III 1.5 TDCi Paketleri
    ('p4444444-4444-4444-4444-444444444411', 'e4444444-4444-4444-4444-444444444412', 'economic', 'Ford Focus III 1.5 TDCi Ekonomik Paket', 'Shell', 'Filtron', 2150.00, 15, true),
    ('p4444444-4444-4444-4444-444444444412', 'e4444444-4444-4444-4444-444444444412', 'oem', 'Ford Focus III 1.5 TDCi Standart OEM Paket', 'Castrol', 'Bosch', 2850.00, 18, true),
    ('p4444444-4444-4444-4444-444444444413', 'e4444444-4444-4444-4444-444444444412', 'premium', 'Ford Focus III 1.5 TDCi Premium Paket', 'Motul', 'Mann Filter', 3450.00, 20, true)
ON CONFLICT (id) DO UPDATE
SET base_price = EXCLUDED.base_price, discount_rate = EXCLUDED.discount_rate, in_stock = EXCLUDED.in_stock;

-- 5. SEED SAMPLE ORDERS (Örnek Sipariş Kayıtları)
INSERT INTO orders (id, order_number, customer_name, customer_phone, customer_email, shipping_address, vin_number, total_amount, status, items)
VALUES
    (
        'o1111111-1111-1111-1111-111111111111',
        '#OBS-2026-94812',
        'Ahmet Yılmaz',
        '0532 111 22 33',
        'ahmet.yilmaz@example.com',
        'Bağdat Caddesi No: 142/5, Kadıköy / İstanbul',
        'VF1RFB00860123456',
        2890.00,
        'vin_check',
        jsonb_build_array(
            jsonb_build_object(
                'packageName', 'Renault Megane IV 1.5 dCi Standart OEM Paket',
                'vehicle', 'Renault Megane IV (2018) 1.5 dCi',
                'oil', 'Castrol GTX 5W-30 RN17 (5L)',
                'filters', 'Bosch 3lü Filtre Seti',
                'quantity', 1,
                'price', 2890.00,
                'addons', jsonb_build_array('Karbonlu Polen Filtresi Yükseltmesi')
            )
        )
    ),
    (
        'o2222222-2222-2222-2222-222222222222',
        '#OBS-2026-88143',
        'Mehmet Demir',
        '0542 333 44 55',
        'mehmet.demir@example.com',
        'Tunalı Hilmi Cad. No: 58/3, Çankaya / Ankara',
        'WVWZZZAUZHP123456',
        3590.00,
        'shipped',
        jsonb_build_array(
            jsonb_build_object(
                'packageName', 'VW Golf VII 1.6 TDI Premium Performans Paketi',
                'vehicle', 'Volkswagen Golf VII (2017) 1.6 TDI',
                'oil', 'Motul 8100 X-clean+ 5W-30 (5L)',
                'filters', 'Mann Filter Orijinal Set',
                'quantity', 1,
                'price', 3590.00,
                'addons', jsonb_build_array('Mazot Filtresi', 'Konsantre Kışlık Cam Suyu')
            )
        )
    )
ON CONFLICT (order_number) DO NOTHING;
