// What the website sends to our API, and what the API sends back.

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

export interface UserInfo {
  id: number;
  email: string;
  role: string;
  lastLogin: string;
}
