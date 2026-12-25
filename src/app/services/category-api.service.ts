import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, of } from 'rxjs';
import { API_BASE } from './api.config';
import { LocalChangesService } from './local-changes.service';
import { ApiCategory, ApiCategoryRequest, DummyCategory } from '../models/api.model';

export const SHOP_CATEGORIES = ['laptops', 'tablets', 'mobile-accessories'];

const CHANGES_KEY = 'nova_api_category_changes';

/**
 * Reads the categories from DummyJSON.
 * DummyJSON has no address to add, edit or delete a category, so those stay in this browser.
 */
@Injectable({
  providedIn: 'root',
})
export class CategoryApiService {
  constructor(private http: HttpClient, private changes: LocalChangesService) {}

  /** GET /products/categories */
  getAll(): Observable<ApiCategory[]> {
    return this.http.get<DummyCategory[]>(API_BASE + '/products/categories').pipe(
      map((answer) => {
        const list: ApiCategory[] = [];
        for (let i = 0; i < SHOP_CATEGORIES.length; i++) {
          for (let j = 0; j < answer.length; j++) {
            if (answer[j].slug === SHOP_CATEGORIES[i]) {
              list.push({ id: i + 1, name: answer[j].name, description: 'From DummyJSON' });
            }
          }
        }
        return this.changes.apply(CHANGES_KEY, list);
      })
    );
  }

  create(body: ApiCategoryRequest): Observable<unknown> {
    return this.update(this.changes.nextId(CHANGES_KEY), body);
  }

  update(id: number, body: ApiCategoryRequest): Observable<unknown> {
    this.changes.saveItem(CHANGES_KEY, { id: id, name: body.name, description: body.description });
    return of('saved');
  }

  delete(id: number): Observable<unknown> {
    this.changes.deleteItem(CHANGES_KEY, id);
    return of('deleted');
  }
}
