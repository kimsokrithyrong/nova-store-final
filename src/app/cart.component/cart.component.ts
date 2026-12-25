import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../services/cart.service';
import { CartItem } from '../models/product.model';
import { ProductImage } from '../shared/product-image/product-image';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [DecimalPipe, RouterLink, ProductImage],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent {
  readonly invoiceDate = new Date();

  constructor(public cart: CartService) {}

  increase(item: CartItem) {
    this.cart.increase(item);
  }

  decrease(item: CartItem) {
    this.cart.decrease(item);
  }

  remove(item: CartItem) {
    this.cart.removeItem(item);
  }

  clear() {
    this.cart.clearCart();
  }

  printInvoice() {
    window.print();
  }
}
