import { Component, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../services/cart.service';
import { ProductServices } from '../services/product.services';
import { CartItem } from '../models/product.model';
import { ProductImage } from '../shared/product-image/product-image';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [DecimalPipe, RouterLink, ProductImage],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent implements OnInit {
  constructor(public cart: CartService, public products: ProductServices) {}

  ngOnInit() {
    this.products.load(() => this.cart.checkWithShop());
  }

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
}
