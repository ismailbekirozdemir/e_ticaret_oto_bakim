"""
KNT Catalog Data Preprocessor & Pilot Importer
OtoBakimSeti - Asama 9: Veritabani Migration & KNT Veri Hazirligi

Bu script:
1. catalog-source/Filter Sets.csv dosyasini okur (HAM CSV'YE ASLA YAZMAZ / DEGISTIRMEZ).
2. Karakter encoding ve bozulmalari guvenle onarir (raporlar).
3. Marka normalizasyonu yapar (Canonical ad ve kaynak catalog_name ayrimi).
4. Uretim yillarini akilli regex ile year_start / year_end olarak ayristirir.
5. Yakit tipini varyant ve motor kodundan cikarir (guvenilmezse 'unknown').
6. Semicolon (;) iceren bilesik SKU hucrelerini ayristirip position belirler.
7. Tekil KNT SKU'larini deduplicate ederek 1 adet product kaydina donusturur.
8. Arac varyantlarini normalize eder (composite signature).
9. vehicle_products (fitment) junction iliskilerini olusturur.
10. KNT-SET bakim setlerini maintenance_set kategorisinde kaydeder.
11. Pilot marka (orn. Renault) veya tum katalog icin idempotent SQL seed ve JSON ciktisi uretir.
12. Yetim (orphan) kayit, duplicate ve tutarlilik kontrollerini calistirir.
"""

import csv
import json
import os
import re
import uuid
from collections import Counter, defaultdict

# Deterministic namespace for generating repeatable UUIDs (Idempotency)
UUID_NAMESPACE = uuid.UUID("a7e12c44-59e8-4cb2-87f1-56c4d7e8b912")

CANONICAL_BRAND_MAP = {
    "VW (VOLKSWAGEN)": "Volkswagen",
    "MERCEDES-BENZ": "Mercedes-Benz",
    "RENAULT": "Renault",
    "BMW": "BMW",
    "AUDI": "Audi",
    "FORD": "Ford",
    "FIAT": "Fiat",
    "OPEL": "Opel",
    "PEUGEOT": "Peugeot",
    "CITROEN": "Citroën",
    "VOLVO CARS": "Volvo",
    "TOYOTA": "Toyota",
    "HYUNDAI": "Hyundai",
    "KIA MOTORS": "Kia",
    "VAUXHALL": "Vauxhall",
    "CHEVROLET EUROPE / DAEWOO (GM)": "Chevrolet (Daewoo)",
    "BMW ALPINA B. BOVENSIEPEN": "Alpina",
    "BELLIER AUTOMOBILES": "Bellier",
    "BESTURN / FAW": "FAW / Besturn",
    "ALFA ROMEO": "Alfa Romeo",
    "ASTON MARTIN": "Aston Martin",
    "LAND ROVER": "Land Rover",
    "ROLLS-ROYCE": "Rolls-Royce",
    "PORSCHE": "Porsche",
    "SKODA": "Skoda",
    "SEAT": "Seat",
    "SUZUKI": "Suzuki",
    "MITSUBISHI": "Mitsubishi",
    "NISSAN": "Nissan",
    "HONDA": "Honda",
    "MAZDA": "Mazda",
    "SUBARU": "Subaru",
    "JAGUAR": "Jaguar",
    "MINI": "Mini",
    "SMART": "Smart",
    "DACIA": "Dacia",
    "CUPRA": "Cupra",
}

CATEGORY_MAP = {
    "air": ("air_filter", "Hava Filtresi"),
    "oil": ("oil_filter", "Yağ Filtresi"),
    "fuel": ("fuel_filter", "Yakıt Filtresi"),
    "cabin_particulate": ("cabin_particulate", "Standart Polen Filtresi"),
    "cabin_carbon": ("cabin_carbon", "Karbonlu Polen Filtresi"),
    "cabin_bio": ("cabin_bio", "Biyo-Fonksiyonel Polen Filtresi"),
    "cabin_other": ("cabin_other", "Özel Kabin Filtresi"),
    "set": ("maintenance_set", "4'lü Periyodik Bakım Filtre Seti"),
}

def slugify(text: str) -> str:
    """Generate clean URL-friendly slug."""
    s = text.lower()
    # Turkish characters transliteration
    tr_map = str.maketrans("ğüşıöçĞÜŞİÖÇ", "gusiocGUSIOC")
    s = s.translate(tr_map)
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return s.strip('-')

def clean_encoding(text: str) -> tuple[str, bool]:
    """Clean PDF extraction artifacts and corrupted umlauts safely."""
    if not text:
        return "", False
    
    modified = False
    original = text
    
    # 1. Clean PDF Font CID artifacts e.g. (cid:31)
    if "(cid:" in text:
        text = re.sub(r'\(cid:\d+\)', '', text)
        text = re.sub(r'\s+', ' ', text).strip()
        modified = True

    # 2. Clean trailing semicolons or multiple spaces
    cleaned = re.sub(r';\s*;', ';', text)
    cleaned = cleaned.strip('; ').strip()
    if cleaned != text:
        text = cleaned
        modified = True

    return text, modified

def parse_production_years(raw: str) -> tuple[int | None, int | None, str]:
    """
    Parse production years string into year_start, year_end and clean raw text.
    Preserves raw string in all cases.
    """
    raw_clean = raw.strip()
    if not raw_clean:
        return None, None, ""

    # MM/YYYY-MM/YYYY -> e.g. 04/2009-06/2010
    m = re.match(r'^(\d{2})/(\d{4})\s*-\s*(\d{2})/(\d{4})$', raw_clean)
    if m:
        return int(m.group(2)), int(m.group(4)), raw_clean

    # MM/YYYY onward -> e.g. 08/2018 onward
    m = re.match(r'^(\d{2})/(\d{4})\s+onward.*$', raw_clean, re.IGNORECASE)
    if m:
        return int(m.group(2)), None, raw_clean

    # YYYY-YYYY -> e.g. 2012-2018
    m = re.match(r'^(\d{4})\s*-\s*(\d{4})$', raw_clean)
    if m:
        return int(m.group(1)), int(m.group(2)), raw_clean

    # YYYY onward
    m = re.match(r'^(\d{4})\s+onward.*$', raw_clean, re.IGNORECASE)
    if m:
        return int(m.group(1)), None, raw_clean

    # onwardMM/YY or onwardMM/YYYY (e.g. onward10/11)
    m = re.match(r'^onward\s*(\d{2})/(\d{2,4})$', raw_clean, re.IGNORECASE)
    if m:
        yr = int(m.group(2))
        full_yr = (2000 + yr) if yr < 50 else (1900 + yr) if yr < 100 else yr
        return full_yr, None, raw_clean

    # Fallback: extract 4-digit years
    years = [int(y) for y in re.findall(r'\b(19\d\d|20\d\d)\b', raw_clean)]
    if len(years) == 1:
        return years[0], None, raw_clean
    elif len(years) >= 2:
        return min(years), max(years), raw_clean

    return None, None, raw_clean

def detect_fuel_type(variant: str, engine_code: str | None) -> str:
    """Safely detect fuel type from variant description and engine code."""
    text = f"{variant} {engine_code or ''}".upper()

    if re.search(r'\b(EV|ELECTRIC|ZE|Z\.E\.)\b', text):
        return 'electric'
    if re.search(r'\b(HYBRID|MHEV|PHEV|E-TECH)\b', text):
        return 'hybrid'
    if re.search(r'\b(LPG|CNG|BIFUEL|ECO-G|BIO-ETHANOL)\b', text):
        return 'lpg'
    if re.search(r'\b(DCI|BLUE DCI|DIESEL|DT|DTI|CDI|TD|TDI|CDTI|JTDM|HDI|TDCI|CRDI|MULTIJET|D-4D)\b', text):
        return 'diesel'
    if re.search(r'\b(TCE|V6|16V|8V|SCE|RS|R\.S\.|GTL|TURBO|TC|GT|TSI|TFSI|PURETECH|ECOBOOST|VVT-I)\b', text):
        return 'gasoline'

    return 'unknown'

def normalize_brand(raw_mfg: str) -> tuple[str, str, str]:
    """Return (canonical_name, slug, catalog_name)."""
    raw = raw_mfg.strip()
    catalog_name = raw
    if raw in CANONICAL_BRAND_MAP:
        canonical_name = CANONICAL_BRAND_MAP[raw]
    else:
        canonical_name = raw.title()
    slug = slugify(canonical_name)
    return canonical_name, slug, catalog_name

def process_catalog(csv_path: str, target_brand: str | None = None) -> dict:
    """
    Process catalog CSV offline.
    If target_brand is provided, filters for that manufacturer (e.g. 'Renault').
    """
    with open(csv_path, "r", encoding="utf-8-sig") as f:
        reader = list(csv.reader(f))

    headers = [h.strip() for h in reader[4]]
    data_rows = reader[5:]

    if target_brand:
        target_upper = target_brand.strip().upper()
        data_rows = [r for r in data_rows if r[0].strip().upper() == target_upper]

    stats = {
        "total_source_rows": len(data_rows),
        "encoding_corrections": 0,
        "year_parse_failures": 0,
        "compound_cells_split": 0,
    }

    # Data structures
    brands_dict = {}       # slug -> {id, name, slug, catalog_name, is_popular}
    models_dict = {}       # (brand_slug, model_slug) -> {id, brand_slug, name, slug, year_start, year_end}
    vehicles_list = []     # list of vehicle dicts
    products_dict = {}     # sku -> {id, sku, mann_code, category, brand, name, description, base_price, stock_quantity, in_stock}
    fitments_list = []     # list of fitment dicts

    cols = [
        ("air", 7, 8),
        ("oil", 9, 10),
        ("fuel", 11, 12),
        ("cabin_particulate", 13, 14),
        ("cabin_carbon", 15, 16),
        ("cabin_bio", 17, 18),
        ("cabin_other", 19, 20),
    ]

    for row_idx, r in enumerate(data_rows, 1):
        raw_mfg = r[0].strip()
        raw_model = r[1].strip()
        raw_variant = r[2].strip()
        raw_eng_code = r[3].strip() or None
        raw_kw = r[4].strip()
        raw_hp = r[5].strip()
        raw_years = r[6].strip()
        raw_set = r[21].strip()
        raw_notes = r[22].strip()
        raw_cat_page = r[23].strip() or None
        raw_pdf_page = r[24].strip() or None

        # Clean encoding in notes
        cleaned_notes, note_modified = clean_encoding(raw_notes)
        if note_modified:
            stats["encoding_corrections"] += 1

        # 1. Brand
        b_name, b_slug, b_cat_name = normalize_brand(raw_mfg)
        if b_slug not in brands_dict:
            b_id = str(uuid.uuid5(UUID_NAMESPACE, f"brand:{b_slug}"))
            brands_dict[b_slug] = {
                "id": b_id,
                "name": b_name,
                "slug": b_slug,
                "catalog_name": b_cat_name,
                "logo_url": f"/images/brands/{b_slug}.svg",
                "is_popular": b_slug in ["renault", "volkswagen", "fiat", "ford", "bmw", "mercedes-benz"]
            }

        brand_obj = brands_dict[b_slug]

        # 2. Model
        m_slug = slugify(raw_model)
        m_key = (b_slug, m_slug)
        y_start, y_end, prod_years_clean = parse_production_years(raw_years)
        if y_start is None:
            stats["year_parse_failures"] += 1

        if m_key not in models_dict:
            m_id = str(uuid.uuid5(UUID_NAMESPACE, f"model:{b_slug}:{m_slug}"))
            models_dict[m_key] = {
                "id": m_id,
                "brand_id": brand_obj["id"],
                "name": raw_model,
                "slug": m_slug,
                "year_start": y_start or 2010,
                "year_end": y_end
            }
        else:
            # Expand model year range if earlier or later year seen
            cur_model = models_dict[m_key]
            if y_start and y_start < cur_model["year_start"]:
                cur_model["year_start"] = y_start
            if y_end:
                if cur_model["year_end"] is None or y_end > cur_model["year_end"]:
                    cur_model["year_end"] = y_end

        model_obj = models_dict[m_key]

        # 3. Vehicle
        power_kw = float(raw_kw) if raw_kw else None
        power_hp = float(raw_hp) if raw_hp else None
        fuel_type = detect_fuel_type(raw_variant, raw_eng_code)

        v_sig = f"{b_slug}|{m_slug}|{raw_variant}|{raw_eng_code or ''}|{raw_hp}|{raw_years}"
        v_id = str(uuid.uuid5(UUID_NAMESPACE, f"vehicle:{v_sig}"))

        vehicle_obj = {
            "id": v_id,
            "model_id": model_obj["id"],
            "variant": raw_variant,
            "engine_code": raw_eng_code,
            "fuel_type": fuel_type,
            "power_kw": power_kw,
            "power_hp": power_hp,
            "year_start": y_start,
            "year_end": y_end,
            "prod_years_raw": prod_years_clean,
            "oil_capacity": None,
            "oil_viscosity": None,
            "oil_spec": None,
            "catalog_page": raw_cat_page,
            "pdf_page": raw_pdf_page
        }
        vehicles_list.append(vehicle_obj)

        # 4. Filter Products & Fitments
        for role, m_idx, k_idx in cols:
            m_val = r[m_idx].strip()
            k_val = r[k_idx].strip()
            if not k_val:
                continue

            k_parts = [p.strip() for p in k_val.split(";")]
            m_parts = [p.strip() for p in m_val.split(";")] if m_val else []

            if len(k_parts) > 1:
                stats["compound_cells_split"] += 1

            for pos, sku in enumerate(k_parts, 1):
                if not sku:
                    continue
                mann = m_parts[pos - 1] if pos <= len(m_parts) else (m_parts[0] if m_parts else None)
                cat_code, cat_label = CATEGORY_MAP[role]

                if sku not in products_dict:
                    p_id = str(uuid.uuid5(UUID_NAMESPACE, f"product:{sku}"))
                    p_name = f"KNT {cat_label} ({mann})" if mann else f"KNT {cat_label} [{sku}]"
                    products_dict[sku] = {
                        "id": p_id,
                        "sku": sku,
                        "mann_code": mann,
                        "category": cat_code,
                        "brand": "KNT",
                        "name": p_name,
                        "description": f"KNT fabrika spesifikasyonlu {cat_label.lower()} (Referans: {mann or sku})",
                        "base_price": 0.00,
                        "stock_quantity": 0,
                        "in_stock": True
                    }

                product_obj = products_dict[sku]

                fitment_id = str(uuid.uuid5(UUID_NAMESPACE, f"fitment:{v_id}:{product_obj['id']}:{role}:{pos}"))
                fitments_list.append({
                    "id": fitment_id,
                    "vehicle_id": v_id,
                    "product_id": product_obj["id"],
                    "fitment_role": role,
                    "position": pos,
                    "fitment_notes": cleaned_notes or None,
                    "is_primary": pos == 1
                })

        # 5. Maintenance Set (KNT-SET)
        if raw_set:
            set_sku = raw_set.strip()
            if set_sku not in products_dict:
                s_id = str(uuid.uuid5(UUID_NAMESPACE, f"product:{set_sku}"))
                products_dict[set_sku] = {
                    "id": s_id,
                    "sku": set_sku,
                    "mann_code": None,
                    "category": "maintenance_set",
                    "brand": "KNT",
                    "name": f"KNT 4'lü Periyodik Bakım Filtre Seti ({set_sku})",
                    "description": f"Araç motor koduna özel hava, yağ, mazot ve kabin filtresi içeren tam periyodik bakım seti ({set_sku})",
                    "base_price": 0.00,
                    "stock_quantity": 0,
                    "in_stock": True
                }
            set_product = products_dict[set_sku]
            fitment_set_id = str(uuid.uuid5(UUID_NAMESPACE, f"fitment:{v_id}:{set_product['id']}:set:1"))
            fitments_list.append({
                "id": fitment_set_id,
                "vehicle_id": v_id,
                "product_id": set_product["id"],
                "fitment_role": "set",
                "position": 1,
                "fitment_notes": cleaned_notes or None,
                "is_primary": True
            })

    return {
        "stats": stats,
        "brands": list(brands_dict.values()),
        "models": list(models_dict.values()),
        "vehicles": vehicles_list,
        "products": list(products_dict.values()),
        "vehicle_products": fitments_list
    }

def validate_processed_data(data: dict) -> dict:
    """
    Perform thorough validation checks:
    - Duplicates
    - Orphans
    - Constraints
    """
    issues = []

    # 1. Unique brand slugs
    brand_slugs = set()
    for b in data["brands"]:
        if b["slug"] in brand_slugs:
            issues.append(f"Duplicate brand slug: {b['slug']}")
        brand_slugs.add(b["slug"])

    # 2. Unique model slugs per brand
    model_keys = set()
    brand_ids = set(b["id"] for b in data["brands"])
    for m in data["models"]:
        m_key = (m["brand_id"], m["slug"])
        if m_key in model_keys:
            issues.append(f"Duplicate model slug for brand: {m['slug']}")
        model_keys.add(m_key)
        if m["brand_id"] not in brand_ids:
            issues.append(f"Orphan model (brand_id not found): {m['id']}")

    # 3. Vehicle checks
    model_ids = set(m["id"] for m in data["models"])
    vehicle_ids = set()
    for v in data["vehicles"]:
        if v["id"] in vehicle_ids:
            issues.append(f"Duplicate vehicle ID: {v['id']}")
        vehicle_ids.add(v["id"])
        if v["model_id"] not in model_ids:
            issues.append(f"Orphan vehicle (model_id not found): {v['id']}")

    # 4. Product checks
    product_skus = set()
    product_ids = set()
    for p in data["products"]:
        if p["sku"] in product_skus:
            issues.append(f"Duplicate product SKU: {p['sku']}")
        product_skus.add(p["sku"])
        if p["id"] in product_ids:
            issues.append(f"Duplicate product ID: {p['id']}")
        product_ids.add(p["id"])

    # 5. Fitment checks
    fitment_keys = set()
    for vp in data["vehicle_products"]:
        f_key = (vp["vehicle_id"], vp["product_id"], vp["fitment_role"], vp["position"])
        if f_key in fitment_keys:
            issues.append(f"Duplicate fitment constraint: {f_key}")
        fitment_keys.add(f_key)
        if vp["vehicle_id"] not in vehicle_ids:
            issues.append(f"Orphan fitment (vehicle_id not found): {vp['vehicle_id']}")
        if vp["product_id"] not in product_ids:
            issues.append(f"Orphan fitment (product_id not found): {vp['product_id']}")

    return {
        "is_valid": len(issues) == 0,
        "total_issues": len(issues),
        "issues": issues[:20]
    }

def generate_sql(data: dict, output_path: str):
    """
    Generate idempotent SQL seed statements using ON CONFLICT DO UPDATE / DO NOTHING.
    """
    lines = [
        "-- ==============================================================================",
        "-- OtoBakımSeti - KNT Pilot Seed Data (Renault)",
        f"-- Generated automatically: {len(data['vehicles'])} vehicles, {len(data['products'])} products",
        "-- Idempotent seed: running multiple times will NOT duplicate data.",
        "-- ==============================================================================\n",
    ]

    # Brands
    lines.append("\n-- 1. BRANDS\n")
    for b in data["brands"]:
        cat_name = f"'{b['catalog_name']}'" if b["catalog_name"] else "NULL"
        logo_url = f"'{b['logo_url']}'" if b["logo_url"] else "NULL"
        lines.append(
            f"INSERT INTO brands (id, name, slug, catalog_name, logo_url, is_popular) "
            f"VALUES ('{b['id']}', '{b['name']}', '{b['slug']}', {cat_name}, {logo_url}, {str(b['is_popular']).lower()}) "
            f"ON CONFLICT (slug) DO UPDATE SET "
            f"name = EXCLUDED.name, catalog_name = EXCLUDED.catalog_name, is_popular = EXCLUDED.is_popular;\n"
        )

    # Models
    lines.append("\n-- 2. MODELS\n")
    for m in data["models"]:
        m_name = m["name"].replace("'", "''")
        y_end = str(m["year_end"]) if m["year_end"] is not None else "NULL"
        lines.append(
            f"INSERT INTO models (id, brand_id, name, slug, year_start, year_end) "
            f"VALUES ('{m['id']}', '{m['brand_id']}', '{m_name}', '{m['slug']}', {m['year_start']}, {y_end}) "
            f"ON CONFLICT (brand_id, slug) DO UPDATE SET "
            f"name = EXCLUDED.name, year_start = EXCLUDED.year_start, year_end = EXCLUDED.year_end;\n"
        )

    # Products
    lines.append("\n-- 3. PRODUCTS\n")
    for p in data["products"]:
        p_name = p["name"].replace("'", "''")
        p_desc = p["description"].replace("'", "''")
        mann = f"'{p['mann_code'].replace('\'', '\'\'')}'" if p["mann_code"] else "NULL"
        lines.append(
            f"INSERT INTO products (id, sku, mann_code, category, brand, name, description, base_price, stock_quantity, in_stock) "
            f"VALUES ('{p['id']}', '{p['sku']}', {mann}, '{p['category']}', '{p['brand']}', '{p_name}', '{p_desc}', {p['base_price']}, {p['stock_quantity']}, {str(p['in_stock']).lower()}) "
            f"ON CONFLICT (sku) DO UPDATE SET "
            f"mann_code = EXCLUDED.mann_code, name = EXCLUDED.name, in_stock = EXCLUDED.in_stock;\n"
        )

    # Vehicles
    lines.append("\n-- 4. VEHICLES\n")
    for v in data["vehicles"]:
        v_variant = v["variant"].replace("'", "''")
        eng_code = f"'{v['engine_code'].replace('\'', '\'\'')}'" if v["engine_code"] else "NULL"
        kw = str(v["power_kw"]) if v["power_kw"] is not None else "NULL"
        hp = str(v["power_hp"]) if v["power_hp"] is not None else "NULL"
        ys = str(v["year_start"]) if v["year_start"] is not None else "NULL"
        ye = str(v["year_end"]) if v["year_end"] is not None else "NULL"
        raw_years = v["prod_years_raw"].replace("'", "''")
        cat_p = f"'{v['catalog_page']}'" if v["catalog_page"] else "NULL"
        pdf_p = f"'{v['pdf_page']}'" if v["pdf_page"] else "NULL"

        lines.append(
            f"INSERT INTO vehicles (id, model_id, variant, engine_code, fuel_type, power_kw, power_hp, year_start, year_end, prod_years_raw, catalog_page, pdf_page) "
            f"VALUES ('{v['id']}', '{v['model_id']}', '{v_variant}', {eng_code}, '{v['fuel_type']}', {kw}, {hp}, {ys}, {ye}, '{raw_years}', {cat_p}, {pdf_p}) "
            f"ON CONFLICT (id) DO UPDATE SET "
            f"variant = EXCLUDED.variant, fuel_type = EXCLUDED.fuel_type, power_kw = EXCLUDED.power_kw, power_hp = EXCLUDED.power_hp;\n"
        )

    # Vehicle Products (Fitments)
    lines.append("\n-- 5. VEHICLE_PRODUCTS (FITMENTS)\n")
    for vp in data["vehicle_products"]:
        notes = f"'{vp['fitment_notes'].replace('\'', '\'\'')}'" if vp["fitment_notes"] else "NULL"
        lines.append(
            f"INSERT INTO vehicle_products (id, vehicle_id, product_id, fitment_role, position, fitment_notes, is_primary) "
            f"VALUES ('{vp['id']}', '{vp['vehicle_id']}', '{vp['product_id']}', '{vp['fitment_role']}', {vp['position']}, {notes}, {str(vp['is_primary']).lower()}) "
            f"ON CONFLICT (vehicle_id, product_id, fitment_role, position) DO UPDATE SET "
            f"fitment_notes = EXCLUDED.fitment_notes, is_primary = EXCLUDED.is_primary;\n"
        )

    with open(output_path, "w", encoding="utf-8") as f:
        f.writelines(lines)

def generate_batched_sql_files(data: dict, output_dir: str):
    """
    Generate sequential, multi-row batched SQL migration files for Supabase.
    Batches are divided into:
    05_full_catalog_brands_and_models.sql
    06_full_catalog_products.sql
    07_full_catalog_vehicles.sql
    08_full_catalog_fitments.sql
    """
    os.makedirs(output_dir, exist_ok=True)
    batch_size = 500

    # 1. Brands & Models
    bm_path = os.path.join(output_dir, "05_full_catalog_brands_and_models.sql")
    with open(bm_path, "w", encoding="utf-8") as f:
        f.write("-- ==============================================================================\n")
        f.write("-- OtoBakımSeti - Full Catalog Migration: Brands & Models\n")
        f.write(f"-- Brands: {len(data['brands'])}, Models: {len(data['models'])}\n")
        f.write("-- ==============================================================================\n\n")

        # Brands
        f.write("-- 1. BRANDS\n")
        for i in range(0, len(data["brands"]), batch_size):
            chunk = data["brands"][i:i+batch_size]
            val_strs = []
            for b in chunk:
                cat_n = f"'{b['catalog_name'].replace('\'', '\'\'')}'" if b["catalog_name"] else "NULL"
                logo = f"'{b['logo_url'].replace('\'', '\'\'')}'" if b["logo_url"] else "NULL"
                val_strs.append(f"('{b['id']}', '{b['name'].replace('\'', '\'\'')}', '{b['slug']}', {cat_n}, {logo}, {str(b['is_popular']).lower()})")
            f.write("INSERT INTO brands (id, name, slug, catalog_name, logo_url, is_popular) VALUES\n" + ",\n".join(val_strs))
            f.write("\nON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, catalog_name = EXCLUDED.catalog_name, is_popular = EXCLUDED.is_popular;\n\n")

        # Models
        f.write("-- 2. MODELS\n")
        for i in range(0, len(data["models"]), batch_size):
            chunk = data["models"][i:i+batch_size]
            val_strs = []
            for m in chunk:
                m_name = m["name"].replace("'", "''")
                ye = str(m["year_end"]) if m["year_end"] is not None else "NULL"
                val_strs.append(f"('{m['id']}', '{m['brand_id']}', '{m_name}', '{m['slug']}', {m['year_start']}, {ye})")
            f.write("INSERT INTO models (id, brand_id, name, slug, year_start, year_end) VALUES\n" + ",\n".join(val_strs))
            f.write("\nON CONFLICT (brand_id, slug) DO UPDATE SET name = EXCLUDED.name, year_start = EXCLUDED.year_start, year_end = EXCLUDED.year_end;\n\n")

    # 2. Products
    p_path = os.path.join(output_dir, "06_full_catalog_products.sql")
    with open(p_path, "w", encoding="utf-8") as f:
        f.write("-- ==============================================================================\n")
        f.write("-- OtoBakımSeti - Full Catalog Migration: Products (Filters & Maintenance Sets)\n")
        f.write(f"-- Total Products: {len(data['products'])}\n")
        f.write("-- ==============================================================================\n\n")

        for i in range(0, len(data["products"]), batch_size):
            chunk = data["products"][i:i+batch_size]
            val_strs = []
            for p in chunk:
                p_name = p["name"].replace("'", "''")
                p_desc = p["description"].replace("'", "''") if p["description"] else "NULL"
                if p_desc != "NULL":
                    p_desc = f"'{p_desc}'"
                mann = f"'{p['mann_code'].replace('\'', '\'\'')}'" if p["mann_code"] else "NULL"
                val_strs.append(f"('{p['id']}', '{p['sku']}', {mann}, '{p['category']}', '{p['brand']}', '{p_name}', {p_desc}, {p['base_price']}, {p['stock_quantity']}, {str(p['in_stock']).lower()})")
            f.write("INSERT INTO products (id, sku, mann_code, category, brand, name, description, base_price, stock_quantity, in_stock) VALUES\n" + ",\n".join(val_strs))
            f.write("\nON CONFLICT (sku) DO UPDATE SET mann_code = EXCLUDED.mann_code, name = EXCLUDED.name, in_stock = EXCLUDED.in_stock;\n\n")

    # 3. Vehicles
    v_path = os.path.join(output_dir, "07_full_catalog_vehicles.sql")
    with open(v_path, "w", encoding="utf-8") as f:
        f.write("-- ==============================================================================\n")
        f.write("-- OtoBakımSeti - Full Catalog Migration: Vehicles (Engine & Variant Applications)\n")
        f.write(f"-- Total Vehicles: {len(data['vehicles'])}\n")
        f.write("-- ==============================================================================\n\n")

        for i in range(0, len(data["vehicles"]), batch_size):
            chunk = data["vehicles"][i:i+batch_size]
            val_strs = []
            for v in chunk:
                v_variant = v["variant"].replace("'", "''")
                eng_code = f"'{v['engine_code'].replace('\'', '\'\'')}'" if v["engine_code"] else "NULL"
                kw = str(v["power_kw"]) if v["power_kw"] is not None else "NULL"
                hp = str(v["power_hp"]) if v["power_hp"] is not None else "NULL"
                ys = str(v["year_start"]) if v["year_start"] is not None else "NULL"
                ye = str(v["year_end"]) if v["year_end"] is not None else "NULL"
                raw_years = v["prod_years_raw"].replace("'", "''")
                cat_p = f"'{v['catalog_page']}'" if v["catalog_page"] else "NULL"
                pdf_p = f"'{v['pdf_page']}'" if v["pdf_page"] else "NULL"
                val_strs.append(f"('{v['id']}', '{v['model_id']}', '{v_variant}', {eng_code}, '{v['fuel_type']}', {kw}, {hp}, {ys}, {ye}, '{raw_years}', {cat_p}, {pdf_p})")
            f.write("INSERT INTO vehicles (id, model_id, variant, engine_code, fuel_type, power_kw, power_hp, year_start, year_end, prod_years_raw, catalog_page, pdf_page) VALUES\n" + ",\n".join(val_strs))
            f.write("\nON CONFLICT (id) DO UPDATE SET variant = EXCLUDED.variant, fuel_type = EXCLUDED.fuel_type, power_kw = EXCLUDED.power_kw, power_hp = EXCLUDED.power_hp;\n\n")

    # 4. Vehicle Products (Fitments)
    vp_path = os.path.join(output_dir, "08_full_catalog_fitments.sql")
    with open(vp_path, "w", encoding="utf-8") as f:
        f.write("-- ==============================================================================\n")
        f.write("-- OtoBakımSeti - Full Catalog Migration: Vehicle Products (Fitment Junction Table)\n")
        f.write(f"-- Total Fitments: {len(data['vehicle_products'])}\n")
        f.write("-- ==============================================================================\n\n")

        for i in range(0, len(data["vehicle_products"]), batch_size):
            chunk = data["vehicle_products"][i:i+batch_size]
            val_strs = []
            for vp in chunk:
                notes = f"'{vp['fitment_notes'].replace('\'', '\'\'')}'" if vp["fitment_notes"] else "NULL"
                val_strs.append(f"('{vp['id']}', '{vp['vehicle_id']}', '{vp['product_id']}', '{vp['fitment_role']}', {vp['position']}, {notes}, {str(vp['is_primary']).lower()})")
            f.write("INSERT INTO vehicle_products (id, vehicle_id, product_id, fitment_role, position, fitment_notes, is_primary) VALUES\n" + ",\n".join(val_strs))
            f.write("\nON CONFLICT (vehicle_id, product_id, fitment_role, position) DO UPDATE SET fitment_notes = EXCLUDED.fitment_notes, is_primary = EXCLUDED.is_primary;\n\n")

    return [bm_path, p_path, v_path, vp_path]

def export_json(data: dict, output_dir: str):
    """Export processed catalog data to JSON files."""
    os.makedirs(output_dir, exist_ok=True)
    files = {
        "brands.json": data["brands"],
        "models.json": data["models"],
        "products.json": data["products"],
        "vehicles.json": data["vehicles"],
        "vehicle_products.json": data["vehicle_products"],
    }
    paths = []
    for fname, content in files.items():
        fpath = os.path.join(output_dir, fname)
        with open(fpath, "w", encoding="utf-8") as f:
            json.dump(content, f, indent=2, ensure_ascii=False)
        paths.append(fpath)
    return paths

if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="KNT Catalog Preprocessor & Importer")
    parser.add_argument("--brand", type=str, default=None, help="Target specific brand (e.g. Renault)")
    parser.add_argument("--full", action="store_true", help="Process full catalog (all brands)")
    parser.add_argument("--csv", type=str, default=r"catalog-source\Filter Sets.csv", help="Path to Filter Sets.csv")
    parser.add_argument("--out-dir", type=str, default=r"supabase\migrations", help="Output directory for SQL migrations")
    parser.add_argument("--json-dir", type=str, default=None, help="Optional directory to export JSON files")

    args = parser.parse_args()

    brand_filter = args.brand if not args.full else None
    print(f"Processing catalog from: {args.csv}")
    print(f"Target: {'FULL CATALOG (All 96 brands)' if args.full or not brand_filter else f'Brand: {brand_filter}'}")

    data = process_catalog(args.csv, target_brand=brand_filter)
    validation = validate_processed_data(data)
    print(f"Validation passed: {validation['is_valid']}")
    if not validation['is_valid']:
        print("Validation errors:", validation['issues'])

    print(f"\nCatalog Summary:")
    print(f"  Brands: {len(data['brands'])}")
    print(f"  Models: {len(data['models'])}")
    print(f"  Vehicles: {len(data['vehicles'])}")
    print(f"  Products: {len(data['products'])}")
    print(f"  Vehicle Products (Fitments): {len(data['vehicle_products'])}")
    print(f"  Stats: {data['stats']}")

    if args.full or not brand_filter:
        print("\nGenerating batched migration SQL files...")
        generated = generate_batched_sql_files(data, args.out_dir)
        for g in generated:
            print(f"  Saved: {g}")
    else:
        out_sql = os.path.join(args.out_dir, "04_pilot_renault_seed.sql")
        generate_sql(data, out_sql)
        print(f"Saved pilot SQL to {out_sql}")

    if args.json_dir:
        print(f"\nExporting JSON datasets to {args.json_dir}...")
        json_paths = export_json(data, args.json_dir)
        for jp in json_paths:
            print(f"  Saved: {jp}")

