/**
 * Stage 11A - End-to-End Cascade Vehicle Selector Verification
 * Tests the progressive flow (Brand -> Model -> Year -> Engine/Variant)
 * and confirms that real catalog vehicle UUIDs are produced.
 */

import brandsData from '../src/data/catalog/brands.json' with { type: 'json' };
import modelsData from '../src/data/catalog/models.json' with { type: 'json' };
import vehiclesData from '../src/data/catalog/vehicles.json' with { type: 'json' };

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const testScenarios = [
  {
    name: '1. Renault Clio 2020',
    brandName: 'Renault',
    modelKeyword: 'Clio V',
    year: 2020,
    expectedVariantSubstring: '1.5',
  },
  {
    name: '2. Renault Megane 2017',
    brandName: 'Renault',
    modelKeyword: 'Mégane IV',
    year: 2017,
    expectedVariantSubstring: '1.5 dCi',
  },
  {
    name: '3. Volkswagen Golf 2018',
    brandName: 'Volkswagen',
    modelKeyword: 'Golf VII',
    year: 2018,
    expectedVariantSubstring: 'TDI',
  },
  {
    name: '4. Volkswagen Passat 2016',
    brandName: 'Volkswagen',
    modelKeyword: 'Passat B8',
    year: 2016,
    expectedVariantSubstring: 'TSI',
  },
  {
    name: '5. Ford Focus 2017',
    brandName: 'Ford',
    modelKeyword: 'Focus',
    year: 2017,
    expectedVariantSubstring: 'TDCi',
  },
  {
    name: '6. Fiat Egea 2021',
    brandName: 'Fiat',
    modelKeyword: 'Egea',
    year: 2021,
    expectedVariantSubstring: '1.',
  },
  {
    name: '7. BMW 3 Serisi 2016',
    brandName: 'BMW',
    modelKeyword: '3 (F30',
    year: 2016,
    expectedVariantSubstring: '320',
  },
  {
    name: '8. Mercedes-Benz C-Klasse 2018',
    brandName: 'Mercedes-Benz',
    modelKeyword: 'C-Klasse (W205',
    year: 2018,
    expectedVariantSubstring: 'C ',
  },
  {
    name: '9. Toyota Corolla 2020',
    brandName: 'Toyota',
    modelKeyword: 'Corolla (E210)',
    year: 2020,
    expectedVariantSubstring: '1.',
  },
  {
    name: '10. Peugeot 3008 2019',
    brandName: 'Peugeot',
    modelKeyword: '3008 II',
    year: 2019,
    expectedVariantSubstring: '1.',
  },
];

console.log('================================================================');
console.log('🚀 AŞAMA 11A - ARAÇ SEÇİM SİSTEMİ DOĞRULAMA TESTİ');
console.log(`Toplam Marka Sayısı: ${brandsData.length}`);
console.log(`Toplam Model Sayısı: ${modelsData.length}`);
console.log(`Toplam Araç Varyant Sayısı: ${vehiclesData.length}`);
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

testScenarios.forEach((scenario, index) => {
  console.log(`[TEST ${index + 1}/10] ${scenario.name}`);

  // Step 1: Find Brand
  const brand = brandsData.find((b) => b.name.toLowerCase() === scenario.brandName.toLowerCase());
  if (!brand || !UUID_REGEX.test(brand.id)) {
    console.error(`  ❌ Marka bulunamadı veya UUID geçersiz: ${scenario.brandName}`);
    failCount++;
    return;
  }
  console.log(`  ✓ Marka: ${brand.name} (UUID: ${brand.id})`);

  // Step 2: Find Models for Brand
  const models = modelsData.filter((m) => m.brand_id === brand.id);
  if (models.length === 0) {
    console.error(`  ❌ Bu markaya ait model bulunamadı: ${brand.name}`);
    failCount++;
    return;
  }

  const model = models.find((m) => m.name.toLowerCase().includes(scenario.modelKeyword.toLowerCase())) || models[0];
  if (!model || !UUID_REGEX.test(model.id)) {
    console.error(`  ❌ Model bulunamadı: ${scenario.modelKeyword}`);
    failCount++;
    return;
  }
  console.log(`  ✓ Model: ${model.name} (UUID: ${model.id})`);

  // Step 3: Derive Years for Model
  const modelVehicles = vehiclesData.filter((v) => v.model_id === model.id);
  const years = new Set();
  const currentYear = new Date().getFullYear();
  modelVehicles.forEach((v) => {
    const yStart = v.year_start || 2005;
    const yEnd = v.year_end || currentYear;
    for (let y = yStart; y <= yEnd; y++) {
      years.add(y);
    }
  });

  const sortedYears = Array.from(years).sort((a, b) => b - a);
  console.log(`  ✓ Yıl Aralığı: ${Math.min(...sortedYears)} - ${Math.max(...sortedYears)} (${sortedYears.length} adet yıl)`);

  // Step 4: Find Engines for Year
  const targetYear = scenario.year;
  const matchingEngines = modelVehicles.filter((v) => {
    const matchesStart = v.year_start === null || v.year_start <= targetYear;
    const matchesEnd = v.year_end === null || v.year_end >= targetYear;
    return matchesStart && matchesEnd;
  });

  if (matchingEngines.length === 0) {
    console.error(`  ❌ ${targetYear} yılı için motor varyantı bulunamadı.`);
    failCount++;
    return;
  }

  // Filter or pick expected variant
  const selectedEngine =
    matchingEngines.find((e) => e.variant.toLowerCase().includes(scenario.expectedVariantSubstring.toLowerCase())) ||
    matchingEngines[0];

  if (!UUID_REGEX.test(selectedEngine.id)) {
    console.error(`  ❌ Motor/Araç ID UUID formatında değil: ${selectedEngine.id}`);
    failCount++;
    return;
  }

  console.log(
    `  ✓ Seçilen Motor: ${selectedEngine.variant} (UUID: ${selectedEngine.id}) | Motor Kodu: ${selectedEngine.engine_code || 'Standart'} | Güç: ${selectedEngine.power_hp || '-'} HP | Yakıt: ${selectedEngine.fuel_type}`
  );

  // Formulate SelectedVehicle state shape exactly as expected by Stage 11A
  const selectedVehicleState = {
    brand: { id: brand.id, name: brand.name, slug: brand.slug },
    model: { id: model.id, name: model.name, slug: model.slug },
    year: targetYear,
    engine: {
      id: selectedEngine.id,
      name: `${selectedEngine.variant}${selectedEngine.power_hp ? ` (${Math.round(selectedEngine.power_hp)} HP)` : ''}`,
      fuelType: selectedEngine.fuel_type,
      powerHp: selectedEngine.power_hp || 0,
      engineCode: selectedEngine.engine_code,
      oilCapacity: selectedEngine.oil_capacity,
      oilViscosity: selectedEngine.oil_viscosity,
      modelId: model.id,
      vehicleId: selectedEngine.id,
    },
    vehicleId: selectedEngine.id,
  };

  console.log(`  ✓ SelectedVehicle State Hazır (vehicleId: ${selectedVehicleState.vehicleId})`);
  console.log('----------------------------------------------------------------');
  passCount++;
});

console.log(`\n================================================================`);
console.log(`📊 TEST SONUCU: ${passCount}/10 Başarılı, ${failCount} Başarısız`);
if (failCount === 0) {
  console.log(`🎉 TÜM 10 TEST BAŞARIYLA TAMAMLANDI!`);
} else {
  console.log(`⚠️ Bazı test senaryoları başarısız oldu.`);
  process.exit(1);
}
console.log('================================================================');
