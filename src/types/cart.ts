import type { MaintenancePackage, AddonOption } from './maintenance';
import type { SelectedVehicle } from './vehicle';
import type { CatalogVehicleProduct } from '@/services/catalogService';

export interface SingleProductVehicleContext {
  vehicleId: string;
  brandName: string;
  modelName: string;
  year: number;
  engineName: string;
  fitmentPosition?: string;
  [key: string]: string | number | undefined;
}

export interface CartPackageItem {
  type: 'package';
  id: string;
  package: MaintenancePackage;
  vehicle?: SelectedVehicle;
  selectedAddons: AddonOption[];
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
}

export interface CartSingleProductItem {
  type: 'single_product';
  id: string;
  product: CatalogVehicleProduct;
  vehicleContext: SingleProductVehicleContext;
  unitPrice: number;
  originalUnitPrice: number;
  quantity: number;
}

export type CartItem = CartPackageItem | CartSingleProductItem;

export interface CartSummary {
  subtotal: number;
  originalSubtotal: number;
  discountTotal: number;
  shippingTotal: number;
  total: number;
  itemCount: number;
  freeShippingThreshold: number;
  freeShippingRemaining: number;
}
