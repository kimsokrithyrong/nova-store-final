import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { API_BASE } from './services/api.config';
import { AuthInterceptor } from './services/auth.interceptor';
import { AuthService } from './services/auth.service';
import { CartService } from './services/cart.service';
import { ProductServices } from './services/product.services';
import { ProductModel } from './models/product.model';

function testLaptop(): ProductModel {
  return {
    id: 1,
    type: 'laptop',
    name: 'Test Laptop',
    brand: 'Nova',
    price: 399,
    category: 'Laptops',
    color: 'Grey',
    image: '',
    cpu: '',
    ram: '',
    storage: '',
    display: '',
    variants: ['Black', 'White ($405)'],
    stock: 5,
    discount: 0,
    description: '',
  };
}

describe('Nova Store', () => {
  let api: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
        provideRouter([]),
      ],
    }).compileComponents();
    api = TestBed.inject(HttpTestingController);
  });

  function loginAs(role: string) {
    const auth = TestBed.inject(AuthService);
    auth.login({ email: 'a@test.com', password: 'secret1' }).subscribe();
    api.expectOne(API_BASE + '/auth/login').flush({
      accessToken: 'test-token',
      expiresAt: new Date(Date.now() + 60000).toISOString(),
      email: 'a@test.com',
      role: role,
    });
    return auth;
  }

  it('shows the shop name', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nova Store');
  });

  it('gives admin rights only to the admin role', () => {
    expect(loginAs('customer').isAdmin()).toBeFalse();
    expect(loginAs('admin').isAdmin()).toBeTrue();
  });

  it('sends the token to the API, and logs out when the API answers 401', () => {
    const auth = loginAs('customer');
    auth.loadMe().subscribe({ error: () => {} });
    const request = api.expectOne(API_BASE + '/auth/me');
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-token');
    request.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('works out the price of an option and the sale discount', () => {
    const products = TestBed.inject(ProductServices);
    const laptop = testLaptop();
    expect(products.priceOf(laptop, 'White ($405)')).toBe(405);
    laptop.discount = 10;
    expect(products.priceOf(laptop, 'Black')).toBe(359.1);
    expect(products.priceOf(laptop, 'White ($405)')).toBe(364.5);
  });

  it('does not put more in the cart than the stock', () => {
    const products = TestBed.inject(ProductServices);
    const cart = TestBed.inject(CartService);
    products.load();
    api.expectOne(API_BASE + '/products').flush([testLaptop()]);
    expect(cart.addToCart(products.products[0], 'Black', 6)).toBeFalse();
    expect(cart.addToCart(products.products[0], 'Black', 5)).toBeTrue();
  });

  it('removes a product from the cart when the shop stopped selling it', () => {
    const products = TestBed.inject(ProductServices);
    const cart = TestBed.inject(CartService);
    products.products = [testLaptop()];
    cart.addToCart(products.products[0], 'Black', 1);
    products.products = [];
    cart.checkWithShop();
    expect(cart.items().length).toBe(0);
  });
});
