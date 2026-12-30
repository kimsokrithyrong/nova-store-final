import { Injectable } from '@angular/core';
import { CartItem, ProductModel } from '../models/product.model';
import { ProductServices } from './product.services';
import { AuthService } from './auth.service';

// Every account has its own cart, so the email is added to the end of this name.
const CART_KEY = 'nova_pc_cart_';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartItems: CartItem[] = [];

  readonly shippingFee = 10;
  readonly vatRate = 0.1;

  constructor(private productService: ProductServices, private auth: AuthService) {
    this.loadCart();
  }

  loadCart() {
    this.cartItems = this.loadFromStorage();
  }

  private storageKey(): string {
    return CART_KEY + this.auth.getEmail().toLowerCase();
  }

  items(): CartItem[] {
    return this.cartItems;
  }

  totalItems(): number {
    let count = 0;
    for (let i = 0; i < this.cartItems.length; i++) {
      count = count + this.cartItems[i].quantity;
    }
    return count;
  }

  totalPrice(): number {
    let total = 0;
    for (let i = 0; i < this.cartItems.length; i++) {
      total = total + this.cartItems[i].price * this.cartItems[i].quantity;
    }
    return Math.round(total * 100) / 100;
  }

  vat(): number {
    return Math.round(this.totalPrice() * this.vatRate * 100) / 100;
  }

  grandTotal(): number {
    if (this.cartItems.length === 0) {
      return 0;
    }
    const total = this.totalPrice() + this.vat() + this.shippingFee;
    return Math.round(total * 100) / 100;
  }

  private loadFromStorage(): CartItem[] {
    try {
      const saved = localStorage.getItem(this.storageKey());
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {}
    return [];
  }

  /** Call this after the products are loaded: it removes items the shop stopped selling and updates the prices. */
  checkWithShop() {
    const remaining: CartItem[] = [];
    for (let i = 0; i < this.cartItems.length; i++) {
      const item = this.cartItems[i];
      const product = this.productService.getProductById(item.productId);
      if (product !== undefined && product.variants.includes(item.variant)) {
        item.name = product.name;
        item.image = product.image;
        item.price = this.productService.priceOf(product, item.variant);
        remaining.push(item);
      }
    }
    this.cartItems = remaining;
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem(this.storageKey(), JSON.stringify(this.cartItems));
    } catch {}
  }

  private isSameItem(a: CartItem, b: CartItem): boolean {
    return a.productId === b.productId && a.variant === b.variant;
  }

  private quantityInCart(productId: number): number {
    let count = 0;
    for (let i = 0; i < this.cartItems.length; i++) {
      const item = this.cartItems[i];
      if (item.productId === productId) {
        count = count + item.quantity;
      }
    }
    return count;
  }

  addToCart(product: ProductModel, variant: string, quantity: number = 1): boolean {
    let amount = Math.floor(quantity);
    if (!(amount >= 1)) {
      amount = 1;
    }

    if (this.quantityInCart(product.id) + amount > this.productService.stockOf(product.id)) {
      return false;
    }

    this.addItem({
      productId: product.id,
      type: product.type,
      name: product.name,
      brand: product.brand,
      color: product.color,
      image: product.image,
      price: this.productService.priceOf(product, variant),
      variant: variant,
      quantity: amount,
    });
    return true;
  }

  private addItem(newItem: CartItem) {
    let alreadyInCart = false;
    for (let i = 0; i < this.cartItems.length; i++) {
      if (this.isSameItem(this.cartItems[i], newItem)) {
        this.cartItems[i].quantity = this.cartItems[i].quantity + newItem.quantity;
        alreadyInCart = true;
      }
    }
    if (!alreadyInCart) {
      this.cartItems.push(newItem);
    }
    this.saveToStorage();
  }

  canIncrease(item: CartItem): boolean {
    return this.quantityInCart(item.productId) < this.productService.stockOf(item.productId);
  }

  increase(item: CartItem) {
    if (!this.canIncrease(item)) {
      return;
    }
    for (let i = 0; i < this.cartItems.length; i++) {
      if (this.isSameItem(this.cartItems[i], item)) {
        this.cartItems[i].quantity = this.cartItems[i].quantity + 1;
      }
    }
    this.saveToStorage();
  }

  decrease(item: CartItem) {
    for (let i = 0; i < this.cartItems.length; i++) {
      const current = this.cartItems[i];
      if (this.isSameItem(current, item)) {
        current.quantity = current.quantity - 1;
      }
    }

    const remaining: CartItem[] = [];
    for (let i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].quantity > 0) {
        remaining.push(this.cartItems[i]);
      }
    }
    this.cartItems = remaining;

    this.saveToStorage();
  }

  removeItem(item: CartItem) {
    const remaining: CartItem[] = [];
    for (let i = 0; i < this.cartItems.length; i++) {
      const current = this.cartItems[i];
      if (!this.isSameItem(current, item)) {
        remaining.push(current);
      }
    }
    this.cartItems = remaining;
    this.saveToStorage();
  }

  clearCart() {
    this.cartItems = [];
    this.saveToStorage();
  }
}
