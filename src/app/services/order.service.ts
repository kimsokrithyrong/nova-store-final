import { Injectable } from '@angular/core';
import { Order } from '../models/order.model';
import { AuthService } from './auth.service';

const ORDERS_KEY = 'nova_pc_orders';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private orders: Order[] = [];

  constructor(private auth: AuthService) {
    this.orders = this.loadFromStorage();
  }

  addOrder(order: Order) {
    this.orders.unshift(order);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(this.orders));
    } catch {}
  }

  /** The Admin sees every order. A customer sees only their own. */
  getOrders(): Order[] {
    if (this.auth.isAdmin()) {
      return this.orders;
    }

    const myOrders: Order[] = [];
    const myEmail = this.auth.getEmail().toLowerCase();
    for (let i = 0; i < this.orders.length; i++) {
      if (this.orders[i].email.toLowerCase() === myEmail) {
        myOrders.push(this.orders[i]);
      }
    }
    return myOrders;
  }

  private loadFromStorage(): Order[] {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (!saved) {
        return [];
      }
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return [];
    } catch {
      return [];
    }
  }
}
