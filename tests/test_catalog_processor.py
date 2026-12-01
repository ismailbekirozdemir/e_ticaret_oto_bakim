"""
Automated Unit Tests for KNT Catalog Processor
OtoBakimSeti - Asama 9: Test Suite
"""

import unittest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from scripts.knt_catalog_processor import (
    slugify,
    clean_encoding,
    parse_production_years,
    detect_fuel_type,
    normalize_brand,
    process_catalog,
    validate_processed_data,
)

class TestKntCatalogProcessor(unittest.TestCase):

    def test_slugify(self):
        self.assertEqual(slugify("Megane IV"), "megane-iv")
        self.assertEqual(slugify("Golf VII (5G1, BQ1)"), "golf-vii-5g1-bq1")
        self.assertEqual(slugify("Clio II / Clio II Campus"), "clio-ii-clio-ii-campus")

    def test_clean_encoding(self):
        text_with_cid = "from engine no.(73) 120715(cid:31); up to engine"
        cleaned, mod = clean_encoding(text_with_cid)
        self.assertTrue(mod)
        self.assertNotIn("(cid:", cleaned)
        self.assertEqual(cleaned, "from engine no.(73) 120715; up to engine")

        clean_text = "Housing Purflux"
        cleaned_clean, mod_clean = clean_encoding(clean_text)
        self.assertFalse(mod_clean)
        self.assertEqual(cleaned_clean, "Housing Purflux")

    def test_parse_production_years(self):
        # 1. MM/YYYY-MM/YYYY
        ys, ye, raw = parse_production_years("04/2009-06/2010")
        self.assertEqual(ys, 2009)
        self.assertEqual(ye, 2010)
        self.assertEqual(raw, "04/2009-06/2010")

        # 2. MM/YYYY onward
        ys, ye, raw = parse_production_years("08/2018 onward")
        self.assertEqual(ys, 2018)
        self.assertIsNone(ye)

        # 3. onwardMM/YY
        ys, ye, raw = parse_production_years("onward10/11")
        self.assertEqual(ys, 2011)
        self.assertIsNone(ye)

        # 4. YYYY-YYYY
        ys, ye, raw = parse_production_years("2015-2020")
        self.assertEqual(ys, 2015)
        self.assertEqual(ye, 2020)

    def test_detect_fuel_type(self):
        self.assertEqual(detect_fuel_type("1.5 dCi 110", "K9K 656"), "diesel")
        self.assertEqual(detect_fuel_type("1.3 TCe GPF", "H5Ht"), "gasoline")
        self.assertEqual(detect_fuel_type("1.6 E-TECH 140", "H4M"), "hybrid")
        self.assertEqual(detect_fuel_type("1.0 TCe Eco-G", "H4Dt"), "lpg")
        self.assertEqual(detect_fuel_type("Z.E. Electric 100", "5AM"), "electric")
        self.assertEqual(detect_fuel_type("Varyant Bilinmeyen", None), "unknown")

    def test_brand_normalization(self):
        name, slug, cat = normalize_brand("VW (VOLKSWAGEN)")
        self.assertEqual(name, "Volkswagen")
        self.assertEqual(slug, "volkswagen")
        self.assertEqual(cat, "VW (VOLKSWAGEN)")

        name, slug, cat = normalize_brand("RENAULT")
        self.assertEqual(name, "Renault")
        self.assertEqual(slug, "renault")
        self.assertEqual(cat, "RENAULT")

    def test_renault_pilot_integrity(self):
        csv_file = r"catalog-source\Filter Sets.csv"
        pilot_data = process_catalog(csv_file, target_brand="Renault")
        
        # 1. Total counts
        self.assertEqual(len(pilot_data["brands"]), 1)
        self.assertEqual(pilot_data["brands"][0]["slug"], "renault")
        self.assertEqual(len(pilot_data["models"]), 55)
        self.assertEqual(len(pilot_data["vehicles"]), 472)
        self.assertEqual(len(pilot_data["products"]), 158)
        self.assertEqual(len(pilot_data["vehicle_products"]), 2652)

        # 2. Validation
        validation = validate_processed_data(pilot_data)
        self.assertTrue(validation["is_valid"], f"Validation failed with: {validation['issues']}")
        self.assertEqual(validation["total_issues"], 0)

        # 3. Product deduplication: every SKU is distinct
        skus = [p["sku"] for p in pilot_data["products"]]
        self.assertEqual(len(skus), len(set(skus)))

        # 4. Vehicle fitments refer only to valid product and vehicle IDs
        vehicle_ids = set(v["id"] for v in pilot_data["vehicles"])
        product_ids = set(p["id"] for p in pilot_data["products"])
        for vp in pilot_data["vehicle_products"]:
            self.assertIn(vp["vehicle_id"], vehicle_ids)
            self.assertIn(vp["product_id"], product_ids)

    def test_mock_products_preservation(self):
        """Verify that processing the catalog does not touch or overwrite mock products."""
        csv_file = r"catalog-source\Filter Sets.csv"
        pilot_data = process_catalog(csv_file, target_brand="Renault")
        
        mock_skus_or_pns = ["OP 643/3", "AP 185/8", "K 1321", "F 026 407 176", "HU 6011 z", "carbon-upgrade-eco"]
        catalog_skus = set(p["sku"] for p in pilot_data["products"])
        
        for mock_id in mock_skus_or_pns:
            self.assertNotIn(mock_id, catalog_skus, f"Mock item {mock_id} should not be in catalog products")

    def test_full_catalog_integrity(self):
        """Verify scope, counts, and zero validation errors across entire 8,173 row catalog."""
        csv_file = r"catalog-source\Filter Sets.csv"
        full_data = process_catalog(csv_file, target_brand=None)

        self.assertEqual(len(full_data["brands"]), 96)
        self.assertEqual(len(full_data["models"]), 1255)
        self.assertEqual(len(full_data["vehicles"]), 8173)
        self.assertEqual(len(full_data["products"]), 1967)
        self.assertEqual(len(full_data["vehicle_products"]), 43829)

        validation = validate_processed_data(full_data)
        self.assertTrue(validation["is_valid"], f"Full catalog validation failed: {validation['issues']}")
        self.assertEqual(validation["total_issues"], 0)

    def test_mann_code_determinism(self):
        """Verify strict 1 MANN Code <-> 1 KNT SKU determinism with zero collisions."""
        csv_file = r"catalog-source\Filter Sets.csv"
        full_data = process_catalog(csv_file, target_brand=None)

        mann_to_sku = {}
        for p in full_data["products"]:
            m = p["mann_code"]
            sku = p["sku"]
            if m:
                if m in mann_to_sku:
                    self.assertEqual(mann_to_sku[m], sku, f"MANN code {m} mapped to conflicting SKUs")
                mann_to_sku[m] = sku

if __name__ == '__main__':
    unittest.main()
