# OtoBakımSeti — Katalog ve Supabase Bağlantı Teşhis Raporu

**Rapor Tarihi:** 9 Ekim 2026  
**Durum:** Teşhis Tamamlandı (Uygulamada hiçbir dosya değiştirilmemiştir)  
**Hedef Kapsam:** SQL migration dosyaları, Supabase bağlantı yapılandırması, KNT katalog veri setleri ve frontend listeleme akışı.

---

## 1. Gerçek Dosya Envanteri

Proje dosya sisteminde doğrudan ve bağımsız olarak yapılan tarama sonuçları aşağıdadır:

### 1.1. SQL Migration Dosyaları (`supabase/migrations/`)

| Dosya Adı | Tam Dosya Yolu | Dosya Boyutu | Satır Sayısı | Durum |
| :--- | :--- | :--- | :--- | :--- |
| `01_initial_schema.sql` | `D:\Hamza_WebSite\supabase\migrations\01_initial_schema.sql` | 4.28 KB | 120 | **Mevcut** (Temel şema & RLS) |
| `02_seed_data.sql` | `D:\Hamza_WebSite\supabase\migrations\02_seed_data.sql` | 10.20 KB | 187 | **Mevcut** (Örnek başlangıç verileri) |
| `03_catalog_schema.sql` | `D:\Hamza_WebSite\supabase\migrations\03_catalog_schema.sql` | 5.47 KB | 133 | **Mevcut** (KNT katalog DDL & indexler) |
| `04_pilot_renault_seed.sql` | `D:\Hamza_WebSite\supabase\migrations\04_pilot_renault_seed.sql` | 1.44 MB | 8,637 | **Mevcut** (Pilot Renault verileri) |
| `05_full_catalog_brands_and_models.sql` | `D:\Hamza_WebSite\supabase\migrations\05_full_catalog_brands_and_models.sql` | 172.19 KB | 1,371 | **Mevcut** (96 marka, 1.255 model) |
| `06_full_catalog_products.sql` | `D:\Hamza_WebSite\supabase\migrations\06_full_catalog_products.sql` | 425.62 KB | 1,985 | **Mevcut** (1.967 filtre ürünü) |
| `07_full_catalog_vehicles.sql` | `D:\Hamza_WebSite\supabase\migrations\07_full_catalog_vehicles.sql` | 1.48 MB | 8,230 | **Mevcut** (8.173 araç varyantı) |
| `08_full_catalog_fitments.sql` | `D:\Hamza_WebSite\supabase\migrations\08_full_catalog_fitments.sql` | 7.02 MB | 44,099 | **Mevcut** (43.829 araç-ürün eşleşmesi) |

> **05 Numaralı Dosya Hakkında Tespit:**  
> Kullanıcının "dosyayı bulamadım, yalnızca iki yerde referans gördüm" ifadesindeki iki referans, `scripts/knt_catalog_processor.py` dosyasının 552. ve 561. satırlarındaki dosya adı tanımlarıdır. Ancak dosya sanal veya referans düzeyinde değildir; `supabase/migrations/05_full_catalog_brands_and_models.sql` yolunda 172.188 bayt boyutunda fiziksel olarak disktedir. 06, 07 ve 08 numaralı dosyalar da aynı klasörde eksiksiz yer almaktadır.

---

### 1.2. Kaynak ve İşleyici Dosyaları

| Yol | Dosya / Dizin | Boyut | Açıklama |
| :--- | :--- | :--- | :--- |
| `D:\Hamza_WebSite\catalog-source\` | Dizin | - | **Mevcut.** Kaynak KNT katalog verileri. |
| `D:\Hamza_WebSite\catalog-source\Filter Sets.csv` | Dosya | 1.74 MB | Ham KNT filtre ve araç eşleme tablosu. |
| `D:\Hamza_WebSite\catalog-source\Read Me.csv` | Dosya | 1.38 KB | Kaynak veri tablosu açıklaması. |
| `D:\Hamza_WebSite\scripts\knt_catalog_processor.py` | Dosya | 31.84 KB | **Mevcut.** CSV verisini ayrıştırıp JSON ve SQL migration üreten Python işlemcisi. |

---

### 1.3. Katalog JSON Veri Dosyaları

Veri setleri hem `data/catalog/` hem de derleyici yolu olan `src/data/catalog/` altında eksiksiz olarak mevcuttur:

| JSON Dosyası | Konum 1 (`data/catalog/`) | Konum 2 (`src/data/catalog/`) | Eleman Sayısı | Durum |
| :--- | :--- | :--- | :--- | :--- |
| `brands.json` | 21.27 KB | 21.27 KB | 96 Marka | Geçerli JSON |
| `models.json` | 281.24 KB | 281.24 KB | 1.255 Model | Geçerli JSON |
| `products.json` | 760.61 KB | 760.61 KB | 1.967 Ürün | Geçerli JSON |
| `vehicles.json` | 3.91 MB | 3.91 MB | 8.173 Araç Varyantı | Geçerli JSON |
| `vehicle_products.json`| 12.92 MB | 12.92 MB | 43.829 Fitment | Geçerli JSON |

---

## 2. Supabase Bağlantı Durumu

### 2.1. `.env` Dosyası İncelemesi (Gizli Değerler Maskelenmiştir)

Mevcut `.env` dosyasının satır analizi:
- **Satır 4:** `VITE_SUPABASE_URL=https://placeholder-project.supabase.co`  
  ⚠️ **KRİTİK BULGU:** Proje URL'si gerçek bir Supabase URL'si değildir; şablon (placeholder) URL olarak kalmıştır.
- **Satır 5:** `VITE_SUPABASE_ANON_KEY=sb_publishable_...` (46 karakter uzunluğunda yeni nesil Supabase publishable API anahtarı girilmiştir).

### 2.2. `isSupabaseConfigured()` Kontrol Mantığı (`src/lib/supabase.ts`)

```typescript
export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes('placeholder-project') &&
    !supabaseAnonKey.includes('placeholder-anon-key')
  );
};
```

**Değerlendirme Sonucu:**
1. `supabaseUrl` değeri `'https://placeholder-project.supabase.co'` içerdiği için `!supabaseUrl.includes('placeholder-project')` ifadesi **`false`** üretmektedir.
2. Bu nedenle `isSupabaseConfigured()` **`false`** dönmektedir.
3. Uygulama başlatıldığında konsola şu uyarı düşmektedir:  
   `[Supabase] Ortam değişkenleri (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) henüz gerçek bir Supabase projesine bağlanmadı. Sistem yerel veritabanı şeması ve mock verilerle çalışmaya devam edecektir.`
4. Sonuç olarak web uygulaması Supabase'e tek bir istek dahi göndermemekte, doğrudan yerel çevrimdışı fallback mantığını çalıştırmaktadır.

### 2.3. Gerçek Supabase Proje URL Tespiti
`.env` dosyasındaki publishable key tek başına proje referansını URL olarak türetmeye yetmediği ve dosyada gerçek bir URL bulunmadığı için frontend şu anda hiçbir canlı Supabase projesini hedeflememektedir.

---

## 3. Supabase SQL Editor'daki Durumun Teşhisi

Kullanıcının SQL Editor'da `brands`, `models`, `vehicles`, `products`, `vehicle_products` tablolarını sorguladığında aldığı:
> `Success. No rows returned`

sonucunun teknik açıklaması:

1. **Tablolar Supabase'de Oluşturulmuştur (DDL Başarılı):**  
   Eğer tablolar veritabanında var olmasaydı PostgreSQL:  
   `ERROR: relation "brands" does not exist`  
   hatası verirdi. `Success. No rows returned` dönmesi, tabloların (`01_initial_schema.sql` veya `03_catalog_schema.sql` ile) Supabase projesinde başarıyla oluşturulduğunu kanıtlar.
2. **Tablolara Veri Hiç Basılmamıştır (0 Satır):**  
   Supabase SQL Editor sorguları doğrudan `postgres` süper kullanıcısı rolüyle çalışır. PostgreSQL'de süper kullanıcı RLS (Row Level Security) kısıtlamalarına tabi değildir. Dolayısıyla tablolarda 1 satır dahi veri olsaydı SQL editöründe görünürdü.
3. **Nedeni:**  
   `05_full_catalog_brands_and_models.sql`, `06_full_catalog_products.sql`, `07_full_catalog_vehicles.sql` ve `08_full_catalog_fitments.sql` dosyaları yeni Supabase veritabanında **çalıştırılmamıştır.**

---

## 4. Araç Seçici ve Ürün Listeleme Akışı

Sistemdeki araç ve ürün akışı incelendiğinde 3 seviyeli bir mimari bulunmaktadır:

```
[Kullanıcı Arayüzü: VehicleSelector / Hero / Modal]
                       │
                       ▼
            [src/services/catalogService.ts]
                       │
       ┌───────────────┴───────────────┐
       ▼                               ▼
[A. isSupabaseConfigured() = TRUE]   [B. isSupabaseConfigured() = FALSE]
       │                               │
       ▼                               ▼
[Supabase dbService Sorguları]       [Yerel JSON Fallback: src/data/catalog/*.json]
  - brands (96)                        - brands.json (96)
  - models (1.255)                     - models.json (1.255)
  - vehicles (8.173)                   - vehicles.json (8.173)
  - vehicle_products (43.829)          - vehicle_products.json (43.829)
  - products (1.967)                   - products.json (1.967)
                                       │ (JSON yüklenemezse)
                                       ▼
                                     [C. Statik Mock: src/constants/vehicle-data.ts]
                                       - Yalnızca 6 Marka (Fiat, Renault, VW, Ford...)
```

### 4.1. Veri Akış Adımları

1. **Marka Listeleme (`fetchCatalogBrands`):**  
   `VehicleSelector` bileşeni açıldığında `fetchCatalogBrands()` çağrılır. Supabase bağlı olmadığından `getLocalBrands()` üzerinden `src/data/catalog/brands.json` yüklenir (96 marka dropdown'a dolar).
2. **Model Listeleme (`fetchCatalogModels`):**  
   Marka seçilince seçilen markanın UUID'si ile `src/data/catalog/models.json` filtrelenir ve modeller dropdown'a dolar.
3. **Yıl Listeleme (`fetchCatalogYears`):**  
   Model seçilince `src/data/catalog/vehicles.json` taranarak o modele ait üretim yılları dinamik olarak çıkarılır.
4. **Motor / Varyant Listeleme (`fetchCatalogEngines`):**  
   Yıl seçilince o yıl ve modelle eşleşen araç motorları listelenir. Motor seçildiğinde `id` olarak gerçek araç UUID'si atanır.
5. **Uyumlu Parçaların Listelenmesi (`fetchCatalogProductsByVehicle`):**  
   Kullanıcı "Bakım Setini Bul" dediğinde `HomePage` üzerindeki `CompatibleProductsSection` bileşenine seçili aracın UUID'si gider. Bu bileşen `vehicle_products.json` ve `products.json` dosyalarını birleştirerek ilgili araca ait hava, yağ, polen ve yakıt filtrelerini `CatalogProductCard` kartları halinde ekrana basar.

### 4.2. Arayüzde "Ürünler Görünmüyor" Algısının İki Temel Nedeni

1. **Ana Sayfadaki Popüler Araçlar Grid'i (`HomePage.tsx` Satır 206):**  
   Hero alanının hemen altında yer alan "En Çok Tercih Edilen Araçlar" bölümü, dinamik katalogdan değil doğrudan eski statik `VEHICLE_DATABASE` sabitinden (sadece 6 marka: Fiat, Renault, VW, Ford, Toyota, Hyundai) beslenmektedir. Kullanıcı bu kartlara baktığında yeni araçları görememektedir.
2. **Mock Araç Tıklamasında ID Uyuşmazlığı:**  
   Kullanıcı ana sayfadaki o 6 popüler araç kartından birine tıklarsa, üretilen araç ID'si UUID değil `ren-meg4-15dci` gibi eski bir metin ID olur. `vehicle_products.json` ise KNT kataloğunun UUID formatındaki araçlarını (`6aa673bb-...`) içerir. Dolayısıyla `CompatibleProductsSection` 0 ürün bulur ve "Bu Araç İçin Katalogda Uygun Ürün Bulunamadı" uyarısı verir.

---

## 5. Kanıtlanmış Sorunlar ve Henüz Doğrulanmamış İhtimaller

### 5.1. Kanıtlanmış Kesin Sorunlar

| # | Kanıtlanmış Sorun | Kesin Kanıt |
| :--- | :--- | :--- |
| **K1** | **`.env` URL'si Eksik / Placeholder Kalmış** | `.env` dosyasının 4. satırı `VITE_SUPABASE_URL=https://placeholder-project.supabase.co` şeklindedir. Kullanıcı sadece anahtarı yapıştırmış, proje URL'sini yapıştırmamıştır. |
| **K2** | **Frontend Supabase İletişimini Reddediyor** | `src/lib/supabase.ts` içerisindeki `isSupabaseConfigured()` kontrolü URL'de `placeholder-project` gördüğü için `false` dönmektedir. Uygulama Supabase API'sine istek atmamaktadır. |
| **K3** | **Supabase Veritabanındaki Tablolar Tamamen Boş** | Kullanıcının SQL Editor'da aldığı `Success. No rows returned` yanıtı, tabloların şema olarak var olduğunu ancak satır sayısının kesinlikle 0 olduğunu kanıtlamaktadır. |
| **K4** | **Veri Migration Dosyaları Supabase'e Uygulanmamış** | 05, 06, 07 ve 08 numaralı migration dosyaları diskte mevcut olmasına rağmen yeni Supabase projesinde çalıştırılmamıştır. |
| **K5** | **Ana Sayfa Popüler Araç Kartları Statik Mock'a Bağlı** | `HomePage.tsx` 206. satırda `VEHICLE_DATABASE.map` kullanıldığı için ana sayfadaki hızlı kartlar KNT kataloğundaki 96 markayı değil, eski 6 mock markayı göstermektedir. Bu kartlara tıklandığında da fitment ID uyuşmazlığı nedeniyle ürünler listelenememektedir. |

### 5.2. Çürütülen Yanlış İhtimaller

- ❌ *Migration dosyaları eksik / silinmiş:* **YANLIŞ.** 01'den 08'e kadar tüm dosyalar `supabase/migrations/` altında tam boyutlarıyla mevcuttur.
- ❌ *Katalog JSON verileri eksik:* **YANLIŞ.** Hem `data/catalog/` hem `src/data/catalog/` altında tüm 96 marka, 1.255 model, 8.173 araç, 1.967 ürün ve 43.829 fitment eksiksiz mevcuttur.
- ❌ *SQL Editor'da RLS engeli var:* **YANLIŞ.** SQL Editor superuser (`postgres`) yetkisiyle çalıştığından RLS sorguyu engelleyemez; dönen sonucun boş olması tablolarda fiziksel olarak veri olmadığını kanıtlar.

---

## 6. Sorunu Çözmek İçin Önerilen En Kısa ve Güvenli İşlem Sırası

Aşağıdaki adımlar uygulandığında hem Supabase canlı veritabanı tam olarak doldurulacak hem de frontend doğrudan canlı veritabanından KNT ürünlerini çekecektir:

```
[Adım 1: .env Düzeltme]
       │
       ▼
[Adım 2: Supabase SQL Editor'da Verileri Yükleme (05 -> 06 -> 07 -> 08)]
       │
       ▼
[Adım 3: Vite Yeniden Başlatma & Doğrulama]
```

### Adım 1: `.env` Dosyasına Gerçek Supabase URL'sini Eklemek
Supabase Dashboard -> **Project Settings** -> **API** sayfasına gidip **Project URL** değerini kopyalayın ve `.env` dosyasını güncelleyin:
```env
VITE_SUPABASE_URL=https://<gercek-proje-referansiniz>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_... (mevcut anahtarınız)
```

### Adım 2: SQL Migration Dosyalarını Supabase'e Basmak
Tablolar (`brands`, `models`, `vehicles`, `products`, `vehicle_products`) zaten açık olduğundan, Supabase SQL Editor'da sırasıyla şu dosyaların içeriklerini çalıştırın:
1. `supabase/migrations/05_full_catalog_brands_and_models.sql` (Marka ve modeller yüklenir)
2. `supabase/migrations/06_full_catalog_products.sql` (KNT filtre ürünleri yüklenir)
3. `supabase/migrations/07_full_catalog_vehicles.sql` (8.173 araç varyantı yüklenir)
4. `supabase/migrations/08_full_catalog_fitments.sql` (43.829 araç-ürün uyumluluğu yüklenir)

*(Not: 08 numaralı dosya ~7 MB olduğundan Supabase SQL Editor'a yapıştırırken tarayıcı birkaç saniye duraklayabilir veya dosya parçalı çalıştırılabilir).*

### Adım 3: Vite Geliştirici Sunucusunu Yeniden Başlatmak ve Test Etmek
1. Terminalde Vite sunucusunu durdurup yeniden başlatın (`npm run dev`).
2. Tarayıcıda `F12` konsolunu açın. `[Supabase] Ortam değişkenleri ... henüz gerçek bir Supabase projesine bağlanmadı` uyarısının **kaybolduğunu** teyit edin.
3. Hero alanındaki 4 adımlı araç seçiciden herhangi bir araç (örneğin *Renault -> Megane IV -> 2018 -> 1.5 dCi*) seçip "Bakım Setini Bul" butonuna basın. Canlı Supabase veritabanından çekilen orijinal KNT parçalarının listelendiğini doğrulayın.
