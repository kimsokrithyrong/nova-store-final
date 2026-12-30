import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_BASE, apiErrorMessage } from './api.config';
import { ProductModel, ProductType } from '../models/product.model';
import { PRODUCT_TYPES, ProductTypeInfo } from '../models/product-types';

/** Every product comes from our API. The pages read the "products" list. */
@Injectable({
  providedIn: 'root',
})
export class ProductServices {
  products: ProductModel[] = [];

  loading = false;
  error = '';

  private url = API_BASE + '/products';

  constructor(private http: HttpClient) {}

  /** GET /api/products. Each page calls this when it opens, so the list is always new. */
  load(done?: () => void) {
    this.loading = true;
    this.error = '';
    this.http.get<ProductModel[]>(this.url).subscribe({
      next: (list) => {
        this.products = list;
        this.loading = false;
        if (done) {
          done();
        }
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.error = apiErrorMessage(error, 'Could not load the products.');
      },
    });
  }

  /** POST /api/products */
  addProduct(product: ProductModel): Observable<ProductModel> {
    return this.http.post<ProductModel>(this.url, product).pipe(
      tap((saved) => {
        this.products.push(saved);
      })
    );
  }

  /** PUT /api/products/{id} */
  updateProduct(product: ProductModel): Observable<ProductModel> {
    return this.http.put<ProductModel>(this.url + '/' + product.id, product).pipe(
      tap((saved) => {
        for (let i = 0; i < this.products.length; i++) {
          if (this.products[i].id === saved.id) {
            this.products[i] = saved;
          }
        }
      })
    );
  }

  /** DELETE /api/products/{id} */
  deleteProduct(id: number): Observable<unknown> {
    return this.http.delete(this.url + '/' + id).pipe(
      tap(() => {
        const remaining: ProductModel[] = [];
        for (let i = 0; i < this.products.length; i++) {
          if (this.products[i].id !== id) {
            remaining.push(this.products[i]);
          }
        }
        this.products = remaining;
      })
    );
  }

  /** POST /api/products/reset: puts back the products the shop started with. */
  resetToDefault(): Observable<ProductModel[]> {
    return this.http.post<ProductModel[]>(this.url + '/reset', {}).pipe(
      tap((list) => {
        this.products = list;
      })
    );
  }

  /** The groups that have at least one product, so the menu never opens an empty page. */
  typesInShop(): ProductTypeInfo[] {
    const result: ProductTypeInfo[] = [];
    for (let i = 0; i < PRODUCT_TYPES.length; i++) {
      if (this.getByType(PRODUCT_TYPES[i].value).length > 0) {
        result.push(PRODUCT_TYPES[i]);
      }
    }
    return result;
  }

  getByType(type: ProductType): ProductModel[] {
    const matches: ProductModel[] = [];
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].type === type) {
        matches.push(this.products[i]);
      }
    }
    return matches;
  }

  getProductById(id: number): ProductModel | undefined {
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id === id) {
        return this.products[i];
      }
    }
    return undefined;
  }

  /**
   * An option can carry its own price in brackets, e.g. "White ($405)".
   * If it does, use that price. If not, use the normal product price.
   */
  fullPriceOf(product: ProductModel, variant: string): number {
    const start = variant.indexOf('($');
    const end = variant.indexOf(')', start);
    if (start === -1 || end === -1) {
      return product.price;
    }
    const optionPrice = Number(variant.substring(start + 2, end).replace(',', ''));
    if (optionPrice > 0) {
      return optionPrice;
    }
    return product.price;
  }

  discountOf(product: ProductModel): number {
    if (product.discount === undefined || product.discount === null) {
      return 0;
    }
    return product.discount;
  }

  /** What the customer pays: the full price minus the sale discount. */
  priceOf(product: ProductModel, variant: string): number {
    const fullPrice = this.fullPriceOf(product, variant);
    const price = (fullPrice * (100 - this.discountOf(product))) / 100;
    return Math.round(price * 100) / 100;
  }

  salePrice(product: ProductModel): number {
    return this.priceOf(product, '');
  }

  photosOf(product: ProductModel): string[] {
    if (product.photos !== undefined && product.photos.length > 0) {
      return product.photos.slice();
    }
    if (product.image !== '') {
      return [product.image];
    }
    return [];
  }

  stockOf(id: number): number {
    const product = this.getProductById(id);
    if (product === undefined) {
      return 0;
    }
    return product.stock;
  }
}
