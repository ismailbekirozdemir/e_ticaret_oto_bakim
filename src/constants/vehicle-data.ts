import vehiclesData from '@/data/vehicles.json';
import type { VehicleBrand, VehicleModel, VehicleEngine } from '@/types/vehicle';

/**
 * Single Source of Truth: Hierarchical Vehicle Database loaded from data/vehicles.json
 */
export const VEHICLE_DATABASE: VehicleBrand[] = vehiclesData as unknown as VehicleBrand[];

export const MOCK_BRANDS: VehicleBrand[] = VEHICLE_DATABASE;

export const MOCK_MODELS: Record<string, VehicleModel[]> = VEHICLE_DATABASE.reduce(
  (acc, brand) => {
    acc[brand.id] = (brand.models || []).map((m) => ({
      ...m,
      brandId: brand.id,
    }));
    return acc;
  },
  {} as Record<string, VehicleModel[]>
);

export const MOCK_ENGINES: Record<string, VehicleEngine[]> = VEHICLE_DATABASE.reduce(
  (acc, brand) => {
    (brand.models || []).forEach((model) => {
      acc[model.id] = (model.engines || []).map((eng) => ({
        ...eng,
        modelId: model.id,
      }));
    });
    return acc;
  },
  {} as Record<string, VehicleEngine[]>
);
