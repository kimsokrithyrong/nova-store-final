import { Component } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';
import { Order } from '../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
})
export class OrdersComponent {
  orders: Order[] = [];

  constructor(public auth: AuthService, private orderService: OrderService) {
    this.orders = this.orderService.getOrders();
  }

  totalSales(): number {
    let total = 0;
    for (let i = 0; i < this.orders.length; i++) {
      total = total + this.orders[i].total;
    }
    return total;
  }
}
