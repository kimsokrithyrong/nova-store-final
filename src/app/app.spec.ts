import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { AuthService } from './services/auth.service';
import { AccountStoreService } from './services/account-store.service';
import { OrderService } from './services/order.service';
import { CartService } from './services/cart.service';
import { ProductServices } from './services/product.services';

describe('Nova Store', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });

  it('shows the shop name', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nova Store');
  });

  it('gives admin rights only to the Admin role', () => {
    localStorage.setItem('nova_pc_token', 'test-token');
    localStorage.setItem('nova_pc_roles', '["Customer"]');
    const http = TestBed.inject(HttpClient);
    expect(new AuthService(http, new AccountStoreService()).isLoggedIn()).toBeTrue();
    expect(new AuthService(http, new AccountStoreService()).isAdmin()).toBeFalse();
    localStorage.setItem('nova_pc_roles', '["Admin"]');
    expect(new AuthService(http, new AccountStoreService()).isAdmin()).toBeTrue();
  });

  it('charges the price written inside the option', () => {
    const products = TestBed.inject(ProductServices);
    const memory = { ...products.products[0], price: 399 };
    expect(products.priceOf(memory, 'White ($405)')).toBe(405);
    expect(products.priceOf(memory, 'Black')).toBe(399);
  });

  it('takes the sale discount off the price', () => {
    const products = TestBed.inject(ProductServices);
    const memory = { ...products.products[0], price: 399, discount: 10 };
    expect(products.salePrice(memory)).toBe(359.1);
    expect(products.priceOf(memory, 'White ($405)')).toBe(364.5);
  });

  it('does not sell more than the stock, and reduces stock after an order', () => {
    const products = TestBed.inject(ProductServices);
    const cart = TestBed.inject(CartService);
    const laptop = products.products[0];
    expect(cart.addToCart(laptop, 'Standard', laptop.stock + 1)).toBeFalse();
    expect(cart.addToCart(laptop, 'Standard', laptop.stock)).toBeTrue();
    expect(cart.placeOrder()).toBe('');
    expect(products.stockOf(laptop.id)).toBe(0);
    expect(cart.items().length).toBe(0);
  });

  it('shows customers only their own orders, and shows the Admin all of them', () => {
    localStorage.setItem('nova_pc_token', 'test-token');
    localStorage.setItem('nova_pc_email', 'a@test.com');
    const http = TestBed.inject(HttpClient);
    const order = { invoiceNo: 'INV-1', email: 'a@test.com', date: '2026-01-01', items: [], vat: 0, delivery: 10, total: 10 };
    const customerOrders = new OrderService(new AuthService(http, new AccountStoreService()));
    customerOrders.addOrder(order);
    customerOrders.addOrder({ ...order, email: 'b@test.com' });
    expect(customerOrders.getOrders().length).toBe(1);

    localStorage.setItem('nova_pc_roles', '["Admin"]');
    expect(new OrderService(new AuthService(http, new AccountStoreService())).getOrders().length).toBe(2);
  });
});
