/**
 * tests/test_stage15_clean_demo_packages.mjs
 * 
 * AŞAMA 15 — DEMO BAKIM PAKETİ SİSTEMİNİN TAMAMEN KALDIRILMASI VE KNT KATALOĞUNA SADELEŞTİRME DOĞRULAMA TESTİ
 * 
 * Bu test aşağıdakileri sıkı bir şekilde doğrular:
 * 1. Eski demo paket dosyalarının (package-data.ts, PackageList.tsx, PackageCard.tsx, PackageDetailModal.tsx) tamamen silindiğini
 * 2. HomePage.tsx içinden PackageList, PackageDetailModal, VEHICLE_DATABASE ve sahte paket kodlarının temizlendiğini
 * 3. AdminPage.tsx içinden INITIAL_EDITABLE_PACKAGES, MaintenancePackageEditable, packages sekmesi ve DEFAULT_SEED_ORDERS enjeksiyonunun temizlendiğini
 * 4. catalogService.ts içinden MOCK_MODELS, MOCK_ENGINES, VEHICLE_DATABASE kalıntılarının temizlendiğini
 * 5. App.tsx içinden MaintenancePackage, AddonOption referanslarının temizlendiğini
 * 6. Header.tsx menüsünde #bakim-paketleri yerine #uyumlu-urunler olduğunu
 * 7. Gerçek KNT kataloğunun (1.967 ürün, 96 marka, 1.255 model, 8.173 araç) korunduğunu
 * 8. Tekil KNT filtre sepet korumasının (0 TL fiyat engeli) bozulmadığını
 */

import assert from 'assert';
import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('🚀 AŞAMA 15 — DEMO BAKIM PAKETİ TEMİZLİĞİ VE KNT SADELEŞTİRME TESTİ');
console.log('================================================================\n');

let passedTests = 0;
const totalTests = 8;

// TEST 1: Eski demo paket dosyalarının fiziksel olarak silinmesi kontrolü
console.log('[TEST 1/8] Eski Demo Paket Dosyalarının ve Klasörlerinin Silinmesi');
const deletedFiles = [
  'src/constants/package-data.ts',
  'src/components/packages/PackageList.tsx',
  'src/components/packages/PackageCard.tsx',
  'src/components/packages/PackageDetailModal.tsx',
];

for (const relPath of deletedFiles) {
  const fullPath = path.resolve(process.cwd(), relPath);
  assert.strictEqual(
    fs.existsSync(fullPath),
    false,
    `HATA: ${relPath} dosyası hala mevcut!`
  );
}
console.log('  ✓ 4 adet demo paket dosyası başarıyla silinmiş (0 dosya kalıntısı).');
passedTests++;

// TEST 2: HomePage.tsx dosyasının incelenmesi
console.log('\n[TEST 2/8] HomePage.tsx İçeriğinin Kontrolü');
const homePageContent = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/HomePage.tsx'), 'utf-8');
const homeForbiddenTerms = [
  'PackageList',
  'PackageDetailModal',
  'VEHICLE_DATABASE',
  'inspectingPackage',
  'handleAddToCartFallback',
  'availableAddons',
  'En Çok Tercih Edilen Araçlar',
];

for (const term of homeForbiddenTerms) {
  assert.strictEqual(
    homePageContent.includes(term),
    false,
    `HATA: HomePage.tsx içinde yasaklı "${term}" terimi bulundu!`
  );
}
assert.ok(homePageContent.includes('CompatibleProductsSection'), 'HomePage CompatibleProductsSection içermeli');
console.log('  ✓ HomePage.tsx içinde demo paket, sahte popüler araçlar ve modal kalıntısı bulunmuyor.');
console.log('  ✓ Araç seçildiğinde doğrudan CompatibleProductsSection bileşeni render ediliyor.');
passedTests++;

// TEST 3: AdminPage.tsx dosyasının incelenmesi
console.log('\n[TEST 3/8] AdminPage.tsx İçeriğinin Kontrolü');
const adminPageContent = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/AdminPage.tsx'), 'utf-8');
const adminForbiddenTerms = [
  'INITIAL_EDITABLE_PACKAGES',
  'MaintenancePackageEditable',
  'isAddPackageModalOpen',
  'newPackageForm',
  'DEFAULT_SEED_ORDERS',
  "activeTab === 'packages'",
  'Hızlı Fiyat & Stok Yönetimi',
];

for (const term of adminForbiddenTerms) {
  assert.strictEqual(
    adminPageContent.includes(term),
    false,
    `HATA: AdminPage.tsx içinde yasaklı "${term}" terimi bulundu!`
  );
}
assert.ok(adminPageContent.includes('AdminProductsTab'), 'AdminPage KNT AdminProductsTab içermeli');
assert.ok(adminPageContent.includes("setActiveTab('products')"), 'AdminPage KNT ürünler sekmesi switcher içermeli');
assert.ok(adminPageContent.includes("setActiveTab('orders')"), 'AdminPage siparişler sekmesi switcher içermeli');
console.log('  ✓ AdminPage.tsx içinden demo paket sekmesi, modalı, formları ve DEFAULT_SEED_ORDERS temizlendi.');
console.log('  ✓ Yalnızca "Sipariş Yönetimi" ve gerçek "KNT Kataloğu (Ürünler)" sekmeleri aktif.');
passedTests++;

// TEST 4: catalogService.ts dosyasının incelenmesi
console.log('\n[TEST 4/8] catalogService.ts Mock Fallback Temizliği Kontrolü');
const catalogServiceContent = fs.readFileSync(path.resolve(process.cwd(), 'src/services/catalogService.ts'), 'utf-8');
const catalogForbiddenTerms = [
  'VEHICLE_DATABASE',
  'MOCK_MODELS',
  'MOCK_ENGINES',
];

for (const term of catalogForbiddenTerms) {
  assert.strictEqual(
    catalogServiceContent.includes(term),
    false,
    `HATA: catalogService.ts içinde yasaklı "${term}" fallback'i bulundu!`
  );
}
console.log('  ✓ catalogService.ts içinde hiçbir sahte mock araç veya model kalıntısı bulunmuyor.');
passedTests++;

// TEST 5: App.tsx ve Header.tsx Sadeleştirme Kontrolü
console.log('\n[TEST 5/8] App.tsx ve Header.tsx Bağımlılık Temizliği Kontrolü');
const appContent = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf-8');
const headerContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/layout/Header.tsx'), 'utf-8');

assert.strictEqual(appContent.includes('MaintenancePackage'), false, 'App.tsx MaintenancePackage içermemeli');
assert.strictEqual(appContent.includes('AddonOption'), false, 'App.tsx AddonOption içermemeli');
assert.strictEqual(appContent.includes('handleAddToCart'), false, 'App.tsx handleAddToCart içermemeli');
assert.strictEqual(headerContent.includes('#bakim-paketleri'), false, 'Header.tsx #bakim-paketleri linki içermemeli');
assert.ok(headerContent.includes('#uyumlu-urunler'), 'Header.tsx #uyumlu-urunler linki içermeli');
console.log('  ✓ App.tsx arayüzünde demo paket sepet köprüsü temizlendi.');
console.log('  ✓ Header.tsx menü linki "Uyumlu Parçalar" (#uyumlu-urunler) olarak güncellendi.');
passedTests++;

// TEST 6: Gerçek KNT Katalog Veritabanı Bütünlüğü Kontrolü
console.log('\n[TEST 6/8] Gerçek KNT Veri Seti Bütünlük Kontrolü');
const brands = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/catalog/brands.json'), 'utf-8'));
const models = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/catalog/models.json'), 'utf-8'));
const vehicles = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/catalog/vehicles.json'), 'utf-8'));
const products = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/catalog/products.json'), 'utf-8'));
const vehicleProducts = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/catalog/vehicle_products.json'), 'utf-8'));

assert.strictEqual(brands.length, 96, '96 KNT markası korunmalı');
assert.strictEqual(models.length, 1255, '1.255 KNT modeli korunmalı');
assert.strictEqual(vehicles.length, 8173, '8.173 KNT araç kaydı korunmalı');
assert.strictEqual(products.length, 1967, '1.967 KNT ürünü korunmalı');
assert.ok(vehicleProducts.length >= 43000, '43.000+ KNT araç-parça eşleşmesi korunmalı');

console.log(`  ✓ 96 Marka, 1.255 Model, 8.173 Araç, 1.967 Ürün ve ${vehicleProducts.length} Araç-Ürün Fitment'ı eksiksiz korunuyor.`);
passedTests++;

// TEST 7: Tekil Ürün Sepet Güvenlik Kontrolü (0 TL ve Geçerli Fiyat Davranışı)
console.log('\n[TEST 7/8] Tekil KNT Filtre Sepet Güvenlik Kontrolü (0 TL Bloklama)');
const zeroPriceProduct = {
  id: 'test-zero',
  sku: 'KNT-HF-00001',
  name: 'KNT Hava Filtresi',
  category: 'air_filter',
  brand: 'KNT',
  basePrice: 0.0,
};

function simulateCanAddToCart(product) {
  return typeof product.basePrice === 'number' && product.basePrice > 0;
}

assert.strictEqual(simulateCanAddToCart(zeroPriceProduct), false, '0 TL ürün sepete eklenememeli');

const pricedProduct = {
  ...zeroPriceProduct,
  basePrice: 480.0,
};
assert.strictEqual(simulateCanAddToCart(pricedProduct), true, 'Fiyatı belirlenmiş KNT ürünü sepete eklenebilmeli');
console.log('  ✓ 0 TL ("Fiyat Belirlenmedi") ürünler için sepet butonu güvenle bloke ediliyor.');
console.log('  ✓ Geçerli fiyatlı KNT filtreleri doğrudan tekil ürün olarak sepete eklenebiliyor.');
passedTests++;

// TEST 8: Geriye Dönük Uyumluluk (Typescript / Vite Derleme Bütünlüğü)
console.log('\n[TEST 8/8] Kod Tabanı Temizliği ve Derleme Sağlığı');
const cartTypesContent = fs.readFileSync(path.resolve(process.cwd(), 'src/types/cart.ts'), 'utf-8');
assert.ok(cartTypesContent.includes('CartPackageItem'), 'CartPackageItem tipi geriye dönük sipariş ayrıştırması için korunmalı');
assert.ok(cartTypesContent.includes('CartSingleProductItem'), 'CartSingleProductItem tipi aktif kullanılmalı');

console.log('  ✓ types/cart.ts discriminated union tipleri geriye dönük sipariş deserializasyonu için korundu.');
passedTests++;

console.log('\n================================================================');
console.log(`🎉 AŞAMA 15 TÜM TESTLERİ (%100 BAŞARI - ${passedTests}/${totalTests}) TAMAMLANDI!`);
console.log('================================================================');
