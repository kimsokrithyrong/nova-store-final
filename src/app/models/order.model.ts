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
  status: string;
  items: OrderItem[];
  vat: number;
  delivery: number;
  total: number;
  shipping?: ShippingInfo;
  payment?: string;
}

/** What we send to the API. The API adds the prices, so the browser does not send them. */
export interface NewOrderItem {
  productId: number;
  variant: string;
  quantity: number;
}

export interface NewOrder {
  items: NewOrderItem[];
  shipping: ShippingInfo;
  payment: string;
}
