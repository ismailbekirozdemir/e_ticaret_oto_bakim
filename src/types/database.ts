export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PackageLevel = 'economic' | 'oem' | 'premium';
export type OrderStatus = 'pending' | 'vin_check' | 'shipped' | 'delivered';
export type FuelType = 'diesel' | 'gasoline' | 'hybrid' | 'electric';

export interface Database {
  public: {
    Tables: {
      brands: {
        Row: {
          id: string;
          name: string;
          slug: string;
          catalog_name?: string | null;
          logo_url: string | null;
          is_popular?: boolean | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          catalog_name?: string | null;
          logo_url?: string | null;
          is_popular?: boolean | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          catalog_name?: string | null;
          logo_url?: string | null;
          is_popular?: boolean | null;
          created_at?: string;
        };
        Relationships: [];
      };
      models: {
        Row: {
          id: string;
          brand_id: string;
          name: string;
          slug: string;
          year_start: number;
          year_end: number;
        };
        Insert: {
          id?: string;
          brand_id: string;
          name: string;
          slug: string;
          year_start: number;
          year_end: number;
        };
        Update: {
          id?: string;
          brand_id?: string;
          name?: string;
          slug?: string;
          year_start?: number;
          year_end?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'models_brand_id_fkey';
            columns: ['brand_id'];
            referencedRelation: 'brands';
            referencedColumns: ['id'];
          }
        ];
      };
      engines: {
        Row: {
          id: string;
          model_id: string;
          name: string;
          fuel_type: FuelType | string;
          engine_code: string | null;
          hp: number | null;
          oil_capacity: string | null;
          oil_spec: string | null;
        };
        Insert: {
          id?: string;
          model_id: string;
          name: string;
          fuel_type: FuelType | string;
          engine_code?: string | null;
          hp?: number | null;
          oil_capacity?: string | null;
          oil_spec?: string | null;
        };
        Update: {
          id?: string;
          model_id?: string;
          name?: string;
          fuel_type?: FuelType | string;
          engine_code?: string | null;
          hp?: number | null;
          oil_capacity?: string | null;
          oil_spec?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'engines_model_id_fkey';
            columns: ['model_id'];
            referencedRelation: 'models';
            referencedColumns: ['id'];
          }
        ];
      };
      maintenance_packages: {
        Row: {
          id: string;
          engine_id: string;
          level: PackageLevel;
          name: string;
          oil_brand: string;
          filter_brand: string;
          base_price: number;
          discount_rate: number | null;
          in_stock: boolean;
        };
        Insert: {
          id?: string;
          engine_id: string;
          level: PackageLevel;
          name: string;
          oil_brand: string;
          filter_brand: string;
          base_price: number;
          discount_rate?: number | null;
          in_stock?: boolean;
        };
        Update: {
          id?: string;
          engine_id?: string;
          level?: PackageLevel;
          name?: string;
          oil_brand?: string;
          filter_brand?: string;
          base_price?: number;
          discount_rate?: number | null;
          in_stock?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'maintenance_packages_engine_id_fkey';
            columns: ['engine_id'];
            referencedRelation: 'engines';
            referencedColumns: ['id'];
          }
        ];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string;
          shipping_address: string;
          vin_number: string | null;
          total_amount: number;
          status: OrderStatus;
          items: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string;
          shipping_address: string;
          vin_number?: string | null;
          total_amount: number;
          status?: OrderStatus;
          items: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          customer_name?: string;
          customer_phone?: string;
          customer_email?: string;
          shipping_address?: string;
          vin_number?: string | null;
          total_amount?: number;
          status?: OrderStatus;
          items?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      vehicles: {
        Row: {
          id: string;
          model_id: string;
          variant: string;
          engine_code: string | null;
          fuel_type: string;
          power_kw: number | null;
          power_hp: number | null;
          year_start: number | null;
          year_end: number | null;
          prod_years_raw: string;
          oil_capacity: string | null;
          oil_viscosity: string | null;
          oil_spec: string | null;
          catalog_page: string | null;
          pdf_page: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          model_id: string;
          variant: string;
          engine_code?: string | null;
          fuel_type?: string;
          power_kw?: number | null;
          power_hp?: number | null;
          year_start?: number | null;
          year_end?: number | null;
          prod_years_raw: string;
          oil_capacity?: string | null;
          oil_viscosity?: string | null;
          oil_spec?: string | null;
          catalog_page?: string | null;
          pdf_page?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          model_id?: string;
          variant?: string;
          engine_code?: string | null;
          fuel_type?: string;
          power_kw?: number | null;
          power_hp?: number | null;
          year_start?: number | null;
          year_end?: number | null;
          prod_years_raw?: string;
          oil_capacity?: string | null;
          oil_viscosity?: string | null;
          oil_spec?: string | null;
          catalog_page?: string | null;
          pdf_page?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'vehicles_model_id_fkey';
            columns: ['model_id'];
            referencedRelation: 'models';
            referencedColumns: ['id'];
          }
        ];
      };
      products: {
        Row: {
          id: string;
          sku: string;
          mann_code: string | null;
          category: string;
          brand: string;
          name: string;
          description: string | null;
          base_price: number;
          stock_quantity: number;
          in_stock: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          sku: string;
          mann_code?: string | null;
          category: string;
          brand?: string;
          name: string;
          description?: string | null;
          base_price?: number;
          stock_quantity?: number;
          in_stock?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          sku?: string;
          mann_code?: string | null;
          category?: string;
          brand?: string;
          name?: string;
          description?: string | null;
          base_price?: number;
          stock_quantity?: number;
          in_stock?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      vehicle_products: {
        Row: {
          id: string;
          vehicle_id: string;
          product_id: string;
          fitment_role: string;
          position: number;
          fitment_notes: string | null;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          vehicle_id: string;
          product_id: string;
          fitment_role: string;
          position?: number;
          fitment_notes?: string | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          vehicle_id?: string;
          product_id?: string;
          fitment_role?: string;
          position?: number;
          fitment_notes?: string | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'vehicle_products_vehicle_id_fkey';
            columns: ['vehicle_id'];
            referencedRelation: 'vehicles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'vehicle_products_product_id_fkey';
            columns: ['product_id'];
            referencedRelation: 'products';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      package_level: PackageLevel;
      order_status: OrderStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Convenient row types for application code
export type BrandRow = Database['public']['Tables']['brands']['Row'];
export type BrandInsert = Database['public']['Tables']['brands']['Insert'];
export type ModelRow = Database['public']['Tables']['models']['Row'];
export type ModelInsert = Database['public']['Tables']['models']['Insert'];
export type EngineRow = Database['public']['Tables']['engines']['Row'];
export type EngineInsert = Database['public']['Tables']['engines']['Insert'];
export type MaintenancePackageRow = Database['public']['Tables']['maintenance_packages']['Row'];
export type MaintenancePackageInsert = Database['public']['Tables']['maintenance_packages']['Insert'];
export type OrderRow = Database['public']['Tables']['orders']['Row'];
export type OrderInsert = Database['public']['Tables']['orders']['Insert'];
export type VehicleRow = Database['public']['Tables']['vehicles']['Row'];
export type VehicleInsert = Database['public']['Tables']['vehicles']['Insert'];
export type ProductRow = Database['public']['Tables']['products']['Row'];
export type ProductInsert = Database['public']['Tables']['products']['Insert'];
export type VehicleProductRow = Database['public']['Tables']['vehicle_products']['Row'];
export type VehicleProductInsert = Database['public']['Tables']['vehicle_products']['Insert'];

// Relational / Joined types
export interface ModelWithEngines extends ModelRow {
  engines: EngineRow[];
}

export interface BrandWithModels extends BrandRow {
  models: ModelWithEngines[];
}

export interface EngineWithPackages extends EngineRow {
  maintenance_packages: MaintenancePackageRow[];
}

export interface VehicleFitmentWithProduct extends VehicleProductRow {
  product: ProductRow | null;
}

export interface ModelWithVehicles extends ModelRow {
  vehicles: VehicleRow[];
}

