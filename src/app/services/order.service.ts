import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { NewOrder, Order } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private url = API_BASE + '/orders';

  constructor(private http: HttpClient) {}

  /** GET /api/orders: the API gives the Admin every order, and a customer only their own. */
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.url);
  }

  /** PUT /api/orders/{invoiceNo}/status: only the Admin can do this. */
  changeStatus(invoiceNo: string, status: string): Observable<Order> {
    return this.http.put<Order>(this.url + '/' + invoiceNo + '/status', { status: status });
  }

  /** POST /api/orders: the API checks the stock and works out the price. */
  placeOrder(order: NewOrder): Observable<Order> {
    return this.http.post<Order>(this.url, order);
  }
}
