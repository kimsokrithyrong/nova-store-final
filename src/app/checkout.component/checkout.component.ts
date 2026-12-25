import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { OrderService } from '../services/order.service';
import { Order, OrderItem, ShippingInfo } from '../models/order.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  shipping: ShippingInfo = { fullName: '', phone: '', address: '', city: '', note: '' };

  readonly paymentMethods = ['Cash on delivery', 'Bank transfer', 'Card (demo)'];
  payment = 'Cash on delivery';

  error = '';
  placedOrder: Order | null = null;

  constructor(
    public cart: CartService,
    private auth: AuthService,
    private orders: OrderService,
    private router: Router
  ) {}

  placeOrder() {
    this.error = this.checkForm();
    if (this.error !== '') {
      return;
    }
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }
    // Write the order down first, because cart.placeOrder() empties the cart.
    const order = this.createOrder();
    this.error = this.cart.placeOrder();
    if (this.error === '') {
      this.orders.addOrder(order);
      this.placedOrder = order;
    }
  }

  private checkForm(): string {
    if (this.shipping.fullName.trim() === '') {
      return 'Enter your full name.';
    }
    let digits = 0;
    for (let i = 0; i < this.shipping.phone.length; i++) {
      const letter = this.shipping.phone[i];
      if (letter >= '0' && letter <= '9') {
        digits = digits + 1;
      }
    }
    if (digits < 8) {
      return 'Enter a phone number with at least 8 digits.';
    }
    if (this.shipping.address.trim() === '' || this.shipping.city.trim() === '') {
      return 'Enter your address and your city or province.';
    }
    return '';
  }

  private createOrder(): Order {
    const orderItems: OrderItem[] = [];
    const cartItems = this.cart.items();
    for (let i = 0; i < cartItems.length; i++) {
      orderItems.push({
        name: cartItems[i].name,
        variant: cartItems[i].variant,
        price: cartItems[i].price,
        quantity: cartItems[i].quantity,
      });
    }
    return {
      invoiceNo: this.cart.invoiceNo,
      email: this.auth.getEmail(),
      date: new Date().toISOString(),
      items: orderItems,
      vat: this.cart.vat(),
      delivery: this.cart.shippingFee,
      total: this.cart.grandTotal(),
      shipping: {
        fullName: this.shipping.fullName.trim(),
        phone: this.shipping.phone.trim(),
        address: this.shipping.address.trim(),
        city: this.shipping.city.trim(),
        note: this.shipping.note.trim(),
      },
      payment: this.payment,
    };
  }
}
