export type ProductType = 'laptop' | 'custom-pc' | 'mouse' | 'keyboard' | 'headset' | 'accessory';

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
