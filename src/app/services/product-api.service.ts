import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, Observable, of, tap } from 'rxjs';
import { API_BASE } from './api.config';
import { SHOP_CATEGORIES } from './category-api.service';
import { FIRST_LOCAL_ID, LocalChangesService } from './local-changes.service';
import { ApiProduct, ApiProductPage, ApiProductRequest, DummyProductList } from '../models/api.model';

const CHANGES_KEY = 'nova_api_product_changes';

@Injectable({
  providedIn: 'root',
})
export class ProductApiService {
  private url = API_BASE + '/products';

  private apiProducts: ApiProduct[] = [];

  constructor(private http: HttpClient, private changes: LocalChangesService) {}

  getPage(search: string, categoryId: number | null, page: number, pageSize: number): Observable<ApiProductPage> {
    return this.loadProducts().pipe(
      map((apiList) => {
        const all: ApiProduct[] = this.changes.apply(CHANGES_KEY, apiList);
        const found: ApiProduct[] = [];
        for (let i = 0; i < all.length; i++) {
          const matchesSearch = all[i].name.toLowerCase().includes(search.toLowerCase());
          const matchesCategory = categoryId === null || all[i].categoryId === categoryId;
          if (matchesSearch && matchesCategory) {
            found.push(all[i]);
          }
        }
        const start = (page - 1) * pageSize;
        return {
          items: found.slice(start, start + pageSize),
          totalCount: found.length,
          totalPages: Math.ceil(found.length / pageSize),
        };
      })
    );
  }

  /** GET /products/category/laptops, then the same for the other categories. */
  private loadProducts(): Observable<ApiProduct[]> {
    if (this.apiProducts.length > 0) {
      return of(this.apiProducts);
    }

    const requests: Observable<DummyProductList>[] = [];
    for (let i = 0; i < SHOP_CATEGORIES.length; i++) {
      requests.push(this.http.get<DummyProductList>(this.url + '/category/' + SHOP_CATEGORIES[i] + '?limit=0'));
    }

    // forkJoin waits until every request has an answer.
    return forkJoin(requests).pipe(
      map((answers) => {
        const list: ApiProduct[] = [];
        for (let i = 0; i < answers.length; i++) {
          for (let j = 0; j < answers[i].products.length; j++) {
            const product = answers[i].products[j];
            list.push({
              id: product.id,
              name: product.title,
              price: product.price,
              description: product.description,
              imageUrl: product.thumbnail,
              categoryId: i + 1,
              categoryName: '',
            });
          }
        }
        this.apiProducts = list;
        return list;
      })
    );
  }

  /** POST /products/add */
  create(body: ApiProductRequest): Observable<unknown> {
    return this.http.post(this.url + '/add', this.toDummy(body)).pipe(
      tap(() => {
        this.keep(this.changes.nextId(CHANGES_KEY), body);
      })
    );
  }

  /** PUT /products/{id} */
  update(id: number, body: ApiProductRequest): Observable<unknown> {
    if (id >= FIRST_LOCAL_ID) {
      this.keep(id, body);
      return of('saved');
    }
    return this.http.put(this.url + '/' + id, this.toDummy(body)).pipe(
      tap(() => {
        this.keep(id, body);
      })
    );
  }

  /** DELETE /products/{id} */
  delete(id: number): Observable<unknown> {
    if (id >= FIRST_LOCAL_ID) {
      this.changes.deleteItem(CHANGES_KEY, id);
      return of('deleted');
    }
    return this.http.delete(this.url + '/' + id).pipe(
      tap(() => {
        this.changes.deleteItem(CHANGES_KEY, id);
      })
    );
  }

  private toDummy(body: ApiProductRequest) {
    return {
      title: body.name,
      price: body.price,
      description: body.description,
      thumbnail: body.imageUrl,
    };
  }

  private keep(id: number, body: ApiProductRequest) {
    this.changes.saveItem(CHANGES_KEY, {
      id: id,
      name: body.name,
      price: body.price,
      description: body.description,
      imageUrl: body.imageUrl,
      categoryId: body.categoryId,
      categoryName: '',
    });
  }
}
