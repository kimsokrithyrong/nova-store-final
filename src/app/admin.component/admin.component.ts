import { Component, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../services/api.config';
import { OrderService } from '../services/order.service';
import { ProductServices } from '../services/product.services';
import { UserService } from '../services/user.service';
import { UserInfo } from '../models/api.model';
import { Order } from '../models/order.model';
import { ProductModel } from '../models/product.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent implements OnInit {
  users: UserInfo[] = [];
  orders: Order[] = [];
  message = '';
  error = '';

  constructor(
    public products: ProductServices,
    private orderService: OrderService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.products.load();
    this.loadUsers();
    this.orderService.getOrders().subscribe({
      next: (list) => {
        this.orders = list;
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not load the orders.');
      },
    });
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (list) => {
        this.users = list;
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not load the users.');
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

  /** The API sends the newest order first, so we take the first five. */
  newestOrders(): Order[] {
    return this.orders.slice(0, 5);
  }

  lowStock(): ProductModel[] {
    const list: ProductModel[] = [];
    for (let i = 0; i < this.products.products.length; i++) {
      if (this.products.products[i].stock <= 3) {
        list.push(this.products.products[i]);
      }
    }
    return list;
  }

  deleteUser(user: UserInfo) {
    if (!confirm('Delete the account ' + user.email + '? Their old orders will stay.')) {
      return;
    }
    this.message = '';
    this.error = '';
    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.message = user.email + ' was deleted.';
        this.loadUsers();
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not delete the account.');
      },
    });
  }
}
