import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { AuthRequest, AuthResponse } from '../models/api.model';

const USERS_KEY = 'nova_offline_users';

export const LOCAL_TOKEN = 'offline-token';

/**
 * The accounts that customers create. DummyJSON cannot save new accounts,
 * so they stay in this browser. For a class demo only: the passwords are not encrypted.
 */
@Injectable({
  providedIn: 'root',
})
export class AccountStoreService {
  register(body: AuthRequest): Observable<AuthResponse> {
    if (this.exists(body.email)) {
      return this.fail(400);
    }
    const users = this.getUsers();
    users.push({ email: body.email.toLowerCase(), password: body.password });
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      return this.fail(507);
    }
    return this.loginAnswer(body.email);
  }

  login(body: AuthRequest): Observable<AuthResponse> {
    const users = this.getUsers();
    for (let i = 0; i < users.length; i++) {
      if (users[i].email === body.email.toLowerCase() && users[i].password === body.password) {
        return this.loginAnswer(body.email);
      }
    }
    return this.fail(401);
  }

  exists(email: string): boolean {
    const users = this.getUsers();
    for (let i = 0; i < users.length; i++) {
      if (users[i].email === email.toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  private loginAnswer(email: string): Observable<AuthResponse> {
    const expires = new Date(Date.now() + 8 * 60 * 60 * 1000);
    return of({
      accessToken: LOCAL_TOKEN,
      expiresAt: expires.toISOString(),
      email: email.toLowerCase(),
      role: 'customer',
    });
  }

  private fail(status: number): Observable<AuthResponse> {
    return throwError(() => new HttpErrorResponse({ status: status }));
  }

  private getUsers(): AuthRequest[] {
    try {
      const saved = localStorage.getItem(USERS_KEY);
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch {}
    return [];
  }
}
