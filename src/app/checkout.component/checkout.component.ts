import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../services/api.config';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { OrderService } from '../services/order.service';
import { ProductServices } from '../services/product.services';
import { NewOrder, NewOrderItem, Order, ShippingInfo } from '../models/order.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements OnInit {
  shipping: ShippingInfo = { fullName: '', phone: '', address: '', city: '', note: '' };

  readonly paymentMethods = ['Cash on delivery', 'Bank transfer', 'Card (demo)'];
  payment = 'Cash on delivery';

  error = '';
  sending = false;
  placedOrder: Order | null = null;

  constructor(
    public cart: CartService,
    private auth: AuthService,
    private orders: OrderService,
    private products: ProductServices,
    private router: Router
  ) {}

  ngOnInit() {
    this.products.load(() => this.cart.checkWithShop());
  }

  placeOrder() {
    this.error = this.checkForm();
    if (this.error !== '') {
      return;
    }
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }

    this.sending = true;
    this.orders.placeOrder(this.createOrder()).subscribe({
      next: (order) => {
        this.sending = false;
        this.placedOrder = order;
        this.cart.clearCart();
      },
      error: (error: HttpErrorResponse) => {
        this.sending = false;
        this.error = apiErrorMessage(error, 'Could not place the order.');
      },
    });
  }

  /** The price of the items without VAT and delivery. */
  subtotal(order: Order): number {
    return order.total - order.vat - order.delivery;
  }

  printInvoice() {
    window.print();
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

  /** Only what the customer chose. The API adds the prices. */
  private createOrder(): NewOrder {
    const orderItems: NewOrderItem[] = [];
    const cartItems = this.cart.items();
    for (let i = 0; i < cartItems.length; i++) {
      orderItems.push({
        productId: cartItems[i].productId,
        variant: cartItems[i].variant,
        quantity: cartItems[i].quantity,
      });
    }
    return {
      items: orderItems,
      shipping: this.shipping,
      payment: this.payment,
    };
  }
}
