import type { CartSingleProductItem, SingleProductVehicleContext } from '@/types/cart';
import type { CatalogVehicleProduct } from '@/services/catalogService';
import type { SelectedVehicle } from '@/types/vehicle';

/**
 * Type-safe adapter that transforms a KNT catalog product and vehicle context into a CartSingleProductItem.
 * 
 * Strict business rule:
 * KNT catalog products do NOT have retail prices (basePrice is 0).
 * If basePrice <= 0 or missing, the product cannot be added to cart and an error is thrown.
 */
export function catalogProductToCartItem(
  product: CatalogVehicleProduct,
  vehicle: SelectedVehicle | SingleProductVehicleContext
): CartSingleProductItem {
  // 1. Strict zero-price block: Do not allow items without valid retail price
  if (typeof product.basePrice !== 'number' || product.basePrice <= 0) {
    throw new Error(
      `[CartAdapter] Satış fiyatı olmayan veya 0 TL olan ürün sepete eklenemez: SKU ${product.sku}. KNT ürünleri için geçerli bir perakende fiyat tanımlanmalıdır.`
    );
  }

  // 2. Extract and validate vehicle context
  let context: SingleProductVehicleContext;

  if ('brandName' in vehicle && 'vehicleId' in vehicle) {
    // Already in SingleProductVehicleContext format
    context = vehicle;
  } else {
    // SelectedVehicle object
    const vId = vehicle.vehicleId || vehicle.engine?.vehicleId || vehicle.engine?.id || '';
    if (!vId) {
      throw new Error(
        `[CartAdapter] Ürün için geçerli bir vehicleId bulunamadı: SKU ${product.sku}`
      );
    }

    context = {
      vehicleId: vId,
      brandName: vehicle.brand?.name || 'Bilinmeyen Marka',
      modelName: vehicle.model?.name || 'Bilinmeyen Model',
      year: vehicle.year || 0,
      engineName: vehicle.engine?.name || 'Standart Motor',
      fitmentPosition: product.position ? `Pozisyon ${product.position}` : undefined,
    };
  }

  // 3. Deterministic uniqueness key preserving product and vehicle identity
  const itemId = `${product.id}_${context.vehicleId}`;

  return {
    type: 'single_product',
    id: itemId,
    product,
    vehicleContext: context,
    unitPrice: product.basePrice,
    originalUnitPrice: product.basePrice,
    quantity: 1,
  };
}
