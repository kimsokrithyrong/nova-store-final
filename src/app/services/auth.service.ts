import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, of, switchMap, tap } from 'rxjs';
import { API_BASE } from './api.config';
import { AccountStoreService, LOCAL_TOKEN } from './account-store.service';
import { AuthRequest, AuthResponse, DummyLogin, DummyUser } from '../models/api.model';

const TOKEN_KEY = 'nova_pc_token';
const EMAIL_KEY = 'nova_pc_email';
const EXPIRES_KEY = 'nova_pc_expires';
const ROLES_KEY = 'nova_pc_roles';

const ADMIN_ROLE = 'admin';

/** The accounts with these emails are always Admins. Write them in lowercase. */
const ADMIN_EMAILS = ['sokrithyrong@novastore.com', 'hong@novastore.com'];

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private token = '';
  private email = '';
  private expiresAt = '';
  private roles: string[] = [];

  constructor(private http: HttpClient, private accounts: AccountStoreService) {
    this.loadFromStorage();
  }

  register(body: AuthRequest): Observable<AuthResponse> {
    return this.accounts.register(body).pipe(tap((response) => this.saveLogin(response)));
  }

  /** An email is an account of this website. A username is an account of DummyJSON. */
  login(body: AuthRequest): Observable<AuthResponse> {
    if (body.email.includes('@')) {
      return this.accounts.login(body).pipe(tap((response) => this.saveLogin(response)));
    }
    return this.loginWithApi(body);
  }

  /** Step 1: POST /auth/login gives a token. Step 2: GET /auth/me gives the email and the role. */
  private loginWithApi(body: AuthRequest): Observable<AuthResponse> {
    const loginBody = { username: body.email, password: body.password, expiresInMins: 60 };
    return this.http.post<DummyLogin>(API_BASE + '/auth/login', loginBody).pipe(
      switchMap((answer) => {
        const headers = { Authorization: 'Bearer ' + answer.accessToken };
        return this.http.get<DummyUser>(API_BASE + '/auth/me', { headers: headers }).pipe(
          map((user) => {
            const expires = new Date(Date.now() + 60 * 60 * 1000);
            return {
              accessToken: answer.accessToken,
              expiresAt: expires.toISOString(),
              email: user.email,
              role: user.role,
            };
          })
        );
      }),
      tap((response) => this.saveLogin(response))
    );
  }

  loadMe(): Observable<unknown> {
    if (!this.isApiAccount()) {
      return of('This account is saved in the browser, so there is nothing to ask.');
    }
    return this.http.get<DummyUser>(API_BASE + '/auth/me').pipe(
      tap((user) => {
        this.email = user.email;
        this.roles = [user.role];
        this.saveToStorage();
      })
    );
  }

  isApiAccount(): boolean {
    return this.isLoggedIn() && this.token !== LOCAL_TOKEN;
  }

  logout() {
    this.token = '';
    this.email = '';
    this.expiresAt = '';
    this.roles = [];
    try {
      localStorage.removeItem(ROLES_KEY);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EMAIL_KEY);
      localStorage.removeItem(EXPIRES_KEY);
    } catch {}
  }

  isLoggedIn(): boolean {
    if (this.token === '') {
      return false;
    }
    if (this.expiresAt !== '' && Date.parse(this.expiresAt) <= Date.now()) {
      return false;
    }
    return true;
  }

  /**
   * True for the emails in ADMIN_EMAILS, or when the API gave the Admin role.
   * This only decides what the website shows. In a real shop the server must
   * also check the role, because a person can change data in their own browser.
   */
  isAdmin(): boolean {
    if (!this.isLoggedIn()) {
      return false;
    }
    if (ADMIN_EMAILS.includes(this.email.toLowerCase())) {
      return true;
    }
    for (let i = 0; i < this.roles.length; i++) {
      if (this.roles[i].toLowerCase() === ADMIN_ROLE) {
        return true;
      }
    }
    return false;
  }

  getRoles(): string[] {
    return this.roles;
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
    this.roles = [response.role];
    this.expiresAt = response.expiresAt;
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem(ROLES_KEY, JSON.stringify(this.roles));
      localStorage.setItem(TOKEN_KEY, this.token);
      localStorage.setItem(EMAIL_KEY, this.email);
      localStorage.setItem(EXPIRES_KEY, this.expiresAt);
    } catch {}
  }

  private loadFromStorage() {
    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedEmail = localStorage.getItem(EMAIL_KEY);
      const savedExpires = localStorage.getItem(EXPIRES_KEY);
      const savedRoles = localStorage.getItem(ROLES_KEY);
      if (savedRoles !== null) {
        this.roles = JSON.parse(savedRoles);
      }
      if (savedToken !== null) {
        this.token = savedToken;
      }
      if (savedEmail !== null) {
        this.email = savedEmail;
      }
      if (savedExpires !== null) {
        this.expiresAt = savedExpires;
      }
    } catch {}
  }
}
