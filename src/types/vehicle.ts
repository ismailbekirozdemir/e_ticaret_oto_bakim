export interface VehicleEngine {
  id: string;
  name: string; // e.g. "1.5 dCi (110 HP)", "1.6 TDI", "1.4 TSI"
  fuelType: 'diesel' | 'gasoline' | 'hybrid' | 'electric';
  powerHp: number; // e.g. 110 HP
  engineCode?: string; // e.g. "K9K 656"
  oilCapacity?: string; // e.g. "4.8 Litre"
  oilViscosity?: string; // e.g. "5W-30 RN0720"
  compatibleYears?: number[];
  modelId?: string;
  vehicleId?: string; // Real Supabase vehicle UUID
}

export interface VehicleModel {
  id: string;
  name: string;
  slug: string;
  years: number[];
  engines?: VehicleEngine[];
  brandId?: string;
  yearStart?: number | null;
  yearEnd?: number | null;
}

export interface VehicleBrand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isPopular?: boolean;
  models?: VehicleModel[];
}

export interface SelectedVehicle {
  brand?: VehicleBrand;
  model?: VehicleModel;
  year?: number;
  engine?: VehicleEngine;
  vehicleId?: string; // Direct access to real Supabase vehicle UUID
}

