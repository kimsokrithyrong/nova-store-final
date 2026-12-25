export type ProductType = 'laptop' | 'tablet' | 'accessory';

export interface ProductModel {
  id: number;
  type: ProductType;
  name: string;
  brand: string;
  price: number;
  category: string;
  color: string;
  image: string;
  cpu: string;
  ram: string;
  storage: string;
  display: string;
  variants: string[];
  stock: number;
  discount?: number;
  photos?: string[];
  description: string;
}

export interface CartItem {
  source: 'shop' | 'online';
  productId: number;
  type: ProductType;
  name: string;
  brand: string;
  color: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}
