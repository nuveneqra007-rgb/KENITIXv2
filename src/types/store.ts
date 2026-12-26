export type ProductCategory =
  | 'Creatina'
  | 'Proteína'
  | 'Pre-entreno'
  | 'Recuperación';

export type CatalogFilter = 'Todos' | ProductCategory;

export type SortOption = 'featured' | 'price_asc' | 'price_desc';

export type ShippingZoneId = 'sdq' | 'cibao' | 'este' | 'interior';

export interface ShippingZone {
  id: ShippingZoneId;
  label: string;
  cityDefault: string;
  eta: string;
  method: string;
  feeDop: number;
  cashOnDelivery: boolean;
}

export interface ProductVariant {
  id: string;
  sizeLabel: string;
  grams: number;
  servings: number;
  priceDop: number;
  stock: number;
  image?: string;
}

export interface ProductMacro {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  batchCode: string;
  puritySpec: string;
  shortDescription: string;
  image: string;
  servingSize: string;
  usageProtocol: string;
  macros: ProductMacro[];
  ingredients: string[];
  flavors: string[];
  variants: ProductVariant[];
  stackRole: 'creatine' | 'performance' | 'recovery';
  isFlagship?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  name: string;
  category: ProductCategory;
  sizeLabel: string;
  flavor: string;
  unitPriceDop: number;
  quantity: number;
  image: string;
  fromStack?: boolean;
  isSubscription?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: 'contra_entrega' | 'transferencia';
  notes: string;
}
