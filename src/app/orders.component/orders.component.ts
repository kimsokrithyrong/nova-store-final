import { Component, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../services/api.config';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';
import { Order } from '../models/order.model';
import { ORDER_STATUSES } from '../models/order-status';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  statuses = ORDER_STATUSES;
  loading = true;
  error = '';

  constructor(public auth: AuthService, private orderService: OrderService) {}

  ngOnInit() {
    this.orderService.getOrders().subscribe({
      next: (list) => {
        this.orders = list;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.error = apiErrorMessage(error, 'Could not load the orders.');
      },
    });
  }

  changeStatus(order: Order, status: string) {
    this.error = '';
    this.orderService.changeStatus(order.invoiceNo, status).subscribe({
      next: (saved) => {
        order.status = saved.status;
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not change the status.');
      },
    });
  }

  totalSales(): number {
    let total = 0;
    for (let i = 0; i < this.orders.length; i++) {
      total = total + this.orders[i].total;
    }
    return total;
  }
}
