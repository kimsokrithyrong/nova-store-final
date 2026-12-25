import { Component } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';
import { ProductServices } from '../services/product.services';
import { KnownUser, UserListService } from '../services/user-list.service';
import { AccountStoreService } from '../services/account-store.service';
import { ProductModel } from '../models/product.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  users: KnownUser[] = [];
  message = '';

  constructor(
    public auth: AuthService,
    public orders: OrderService,
    public products: ProductServices,
    private accounts: AccountStoreService,
    private userList: UserListService
  ) {
    this.users = this.userList.getUsers();
  }

  totalSales(): number {
    const list = this.orders.getOrders();
    let total = 0;
    for (let i = 0; i < list.length; i++) {
      total = total + list[i].total;
    }
    return total;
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

  isMe(user: KnownUser): boolean {
    return user.email.toLowerCase() === this.auth.getEmail().toLowerCase();
  }

  canDelete(user: KnownUser): boolean {
    return this.accounts.exists(user.email);
  }

  deleteUser(user: KnownUser) {
    if (!confirm('Delete the account ' + user.email + '? Their old orders will stay.')) {
      return;
    }
    this.userList.deleteUser(user.email);
    this.users = this.userList.getUsers();
    this.message = user.email + ' was deleted.';
  }
}
