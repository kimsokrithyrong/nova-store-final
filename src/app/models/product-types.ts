import { ProductType } from './product.model';

/** One group of products in the shop. The menu, the tabs and the Add item page all use this list. */
export interface ProductTypeInfo {
  value: ProductType;
  label: string;
  categories: string[];
}

export const PRODUCT_TYPES: ProductTypeInfo[] = [
  { value: 'laptop', label: 'Laptops', categories: ['Laptops', 'Gaming laptops', 'Business laptops'] },
  { value: 'custom-pc', label: 'Custom PC', categories: ['Gaming PC', 'Office PC', 'Editing PC'] },
  { value: 'mouse', label: 'Mouse', categories: ['Gaming mice', 'Office mice'] },
  { value: 'keyboard', label: 'Keyboard', categories: ['Gaming keyboards', 'Office keyboards'] },
  { value: 'headset', label: 'Headset', categories: ['Gaming headsets', 'Headphones'] },
  { value: 'accessory', label: 'Accessories', categories: ['Storage', 'Cables', 'Chargers', 'Other'] },
];
