// API documentation: https://dummyjson.com/docs

export interface ApiCategory {
  id: number;
  name: string;
  description: string;
}

export interface ApiCategoryRequest {
  name: string;
  description: string;
}

export interface ApiProduct {
  id: number;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  categoryId: number;
  categoryName: string;
}

export interface ApiProductRequest {
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  categoryId: number;
}

export interface ApiProductPage {
  items: ApiProduct[];
  totalCount: number;
  totalPages: number;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
  email: string;
  role: string;
}

// ---------- What DummyJSON really sends ----------

export interface DummyCategory {
  slug: string;
  name: string;
}

export interface DummyProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  thumbnail: string;
}

export interface DummyProductList {
  products: DummyProduct[];
}

export interface DummyLogin {
  accessToken: string;
}

export interface DummyUser {
  email: string;
  role: string;
}
