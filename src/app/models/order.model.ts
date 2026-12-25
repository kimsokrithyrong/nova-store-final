export interface OrderItem {
  name: string;
  variant: string;
  price: number;
  quantity: number;
}

export interface ShippingInfo {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  note: string;
}

export interface Order {
  invoiceNo: string;
  email: string;
  date: string;
  items: OrderItem[];
  vat: number;
  delivery: number;
  total: number;
  shipping?: ShippingInfo;
  payment?: string;
}
