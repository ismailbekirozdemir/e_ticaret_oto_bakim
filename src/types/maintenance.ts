export type PackageTier = 'economic' | 'standard' | 'premium';

export interface OilDetail {
  brand: string; // e.g. "Castrol", "Motul", "Liqui Moly", "Shell"
  productName: string; // e.g. "Castrol Edge 5W-30 LL", "Motul 8100 X-Clean"
  viscosity: string; // e.g. "5W-30"
  volumeLiters: number; // e.g. 4 or 5
  specification: string; // e.g. "RN0720 / C4", "VW 504.00/507.00"
  oemApproval?: string; // e.g. "Renault RN17 / RN0720, MB 229.52"
  aceaApi?: string; // e.g. "ACEA C3, API SP"
  baseType?: string; // e.g. "Tam Sentetik (Fully Synthetic)"
  imageUrl?: string;
}

export interface FilterItem {
  type: 'oil' | 'air' | 'cabin' | 'fuel';
  name: string; // e.g. "Yağ Filtresi", "Hava Filtresi", "Polen Filtresi"
  brand: string; // e.g. "Bosch", "Mann Filter", "Filtron", "Mahle"
  partNumber?: string;
  oemNumber?: string; // e.g. "Renault OEM: 152095084R"
  dimensions?: string; // e.g. "Dış Çap: 57mm, Yükseklik: 93mm"
  filtrationType?: string; // e.g. "Mikron Selüloz Elyaf / Aktif Karbon"
  threadSize?: string; // e.g. "M20 x 1.5"
  isCarbon?: boolean;
}

export interface AddonOption {
  id: string;
  title: string;
  description?: string;
  price: number;
  type: 'carbon_upgrade' | 'fuel_filter' | 'windshield_fluid' | 'engine_flush';
  isDefaultSelected?: boolean;
}

export interface MaintenancePackage {
  id: string;
  tier: PackageTier;
  title: string;
  tagline: string;
  badge?: string;
  badgeColor?: 'accent' | 'primary' | 'success' | 'navy';
  isRecommended?: boolean;
  basePrice: number;
  originalPrice: number;
  inStock: boolean;
  freeShipping: boolean;
  oil: OilDetail;
  filters: FilterItem[];
  availableAddons: AddonOption[];
}
