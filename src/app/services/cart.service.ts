import { Injectable } from '@angular/core';
import { CartItem, ProductModel } from '../models/product.model';
import { ApiProduct } from '../models/api.model';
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

  invoiceNo = this.newInvoiceNo();

  constructor(private productService: ProductServices, private auth: AuthService) {
    this.loadCart();
  }

  loadCart() {
    this.cartItems = this.loadFromStorage();
  }

  private newInvoiceNo(): string {
    return 'INV-' + Date.now().toString().slice(-6);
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
      if (!saved) {
        return [];
      }
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const items: CartItem[] = [];
        for (let i = 0; i < parsed.length; i++) {
          if (parsed[i].source === 'online') {
            items.push(parsed[i]);
          } else {
            // Leave out products that the shop does not sell any more.
            const product = this.productService.getProductById(parsed[i].productId);
            if (product !== undefined) {
              parsed[i].source = 'shop';
              parsed[i].image = product.image;
              items.push(parsed[i]);
            }
          }
        }
        return items;
      }
      return [];
    } catch {
      return [];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(this.storageKey(), JSON.stringify(this.cartItems));
    } catch {}
  }

  private isSameItem(a: CartItem, b: CartItem): boolean {
    return a.source === b.source && a.productId === b.productId && a.variant === b.variant;
  }

  private quantityInCart(productId: number): number {
    let count = 0;
    for (let i = 0; i < this.cartItems.length; i++) {
      const item = this.cartItems[i];
      if (item.source === 'shop' && item.productId === productId) {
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
      source: 'shop',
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

  addOnlineProduct(product: ApiProduct) {
    this.addItem({
      source: 'online',
      productId: product.id,
      type: 'accessory',
      name: product.name,
      brand: product.categoryName,
      color: 'Grey',
      image: product.imageUrl,
      price: product.price,
      variant: 'Online',
      quantity: 1,
    });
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
    if (item.source === 'online') {
      return true;
    }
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

  /**
   * Checks the stock, takes the items off the shelf and empties the cart.
   * Returns an error message, or an empty string when the order worked.
   */
  placeOrder(): string {
    for (let i = 0; i < this.cartItems.length; i++) {
      const item = this.cartItems[i];
      if (item.source === 'shop') {
        const left = this.productService.stockOf(item.productId);
        if (this.quantityInCart(item.productId) > left) {
          return 'Not enough stock for ' + item.name + '. Only ' + left + ' left.';
        }
      }
    }

    for (let i = 0; i < this.cartItems.length; i++) {
      const item = this.cartItems[i];
      if (item.source === 'shop') {
        this.productService.reduceStock(item.productId, item.quantity);
      }
    }
    this.clearCart();
    this.invoiceNo = this.newInvoiceNo();
    return '';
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
