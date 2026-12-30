import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE } from './api.config';
import { AuthRequest, AuthResponse, UserInfo } from '../models/api.model';

const LOGIN_KEY = 'nova_api_login';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private token = '';
  private email = '';
  private role = '';
  private expiresAt = '';

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  /** POST /api/auth/register */
  register(body: AuthRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(API_BASE + '/auth/register', body)
      .pipe(tap((response) => this.saveLogin(response)));
  }

  /** POST /api/auth/login: the API checks the password and gives a token. */
  login(body: AuthRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(API_BASE + '/auth/login', body)
      .pipe(tap((response) => this.saveLogin(response)));
  }

  /** GET /api/auth/me: the API reads our token and tells us who we are. */
  loadMe(): Observable<UserInfo> {
    return this.http.get<UserInfo>(API_BASE + '/auth/me').pipe(
      tap((user) => {
        this.email = user.email;
        this.role = user.role;
      })
    );
  }

  logout() {
    this.token = '';
    this.email = '';
    this.role = '';
    this.expiresAt = '';
    try {
      localStorage.removeItem(LOGIN_KEY);
    } catch {}
  }

  isLoggedIn(): boolean {
    if (this.token === '') {
      return false;
    }
    return Date.parse(this.expiresAt) > Date.now();
  }

  /**
   * This only decides what the website shows.
   * The real check is in the API: api/middleware/auth.middleware.js
   */
  isAdmin(): boolean {
    return this.isLoggedIn() && this.role === 'admin';
  }

  getRole(): string {
    return this.role;
  }

  getToken(): string {
    return this.token;
  }

  getEmail(): string {
    return this.email;
  }

  private saveLogin(response: AuthResponse) {
    this.token = response.accessToken;
    this.email = response.email;
    this.role = response.role;
    this.expiresAt = response.expiresAt;
    try {
      localStorage.setItem(LOGIN_KEY, JSON.stringify(response));
    } catch {}
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem(LOGIN_KEY);
      if (saved !== null) {
        const login: AuthResponse = JSON.parse(saved);
        this.token = login.accessToken;
        this.email = login.email;
        this.role = login.role;
        this.expiresAt = login.expiresAt;
      }
    } catch {}
  }
}
