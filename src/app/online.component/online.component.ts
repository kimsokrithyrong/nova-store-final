import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ProductApiService } from '../services/product-api.service';
import { CategoryApiService } from '../services/category-api.service';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { apiErrorMessage } from '../services/api.config';
import { ApiCategory, ApiProduct, ApiProductRequest } from '../models/api.model';
import { ProductImage } from '../shared/product-image/product-image';

@Component({
  selector: 'app-online',
  standalone: true,
  imports: [FormsModule, RouterLink, ProductImage],
  templateUrl: './online.component.html',
  styleUrl: './online.component.css',
})
export class OnlineComponent implements OnInit {
  products: ApiProduct[] = [];
  categories: ApiCategory[] = [];
  loading = false;
  saving = false;
  error = '';
  message = '';

  search = '';
  categoryId: number | null = null;
  page = 1;
  pageSize = 6;
  totalPages = 1;
  totalCount = 0;

  editingId: number | null = null;
  newName = '';
  newPrice: number | null = null;
  newCategoryId: number | null = null;
  newImageUrl = '';
  newDescription = '';

  constructor(
    private productApi: ProductApiService,
    private categoryApi: CategoryApiService,
    private cart: CartService,
    private router: Router,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.categoryApi.getAll().subscribe({
      next: (list) => {
        this.categories = list;
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not load the categories.');
      },
    });
  }

  load() {
    this.loading = true;
    this.error = '';
    this.productApi.getPage(this.search.trim(), this.categoryId, this.page, this.pageSize).subscribe({
      next: (result) => {
        this.products = result.items;
        for (let i = 0; i < this.products.length; i++) {
          this.products[i].categoryName = this.categoryNameOf(this.products[i]);
        }
        this.totalCount = result.totalCount;
        this.totalPages = result.totalPages;
        if (this.totalPages < 1) {
          this.totalPages = 1;
        }
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.error = apiErrorMessage(error, 'Could not load the products.');
      },
    });
  }

  private categoryNameOf(product: ApiProduct): string {
    for (let i = 0; i < this.categories.length; i++) {
      if (this.categories[i].id === product.categoryId) {
        return this.categories[i].name;
      }
    }
    return 'No category';
  }

  applyFilters() {
    this.page = 1;
    this.load();
  }

  goToPage(page: number) {
    this.page = page;
    this.load();
  }

  addToCart(product: ApiProduct) {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.cart.addOnlineProduct(product);
    this.message = product.name + ' added to cart.';
  }

  startEdit(product: ApiProduct) {
    this.editingId = product.id;
    this.newName = product.name;
    this.newPrice = product.price;
    this.newCategoryId = product.categoryId;
    this.newImageUrl = product.imageUrl;
    this.newDescription = product.description;
    this.error = '';
    this.message = '';
    const form = document.getElementById('product-form');
    if (form !== null) {
      form.scrollIntoView();
    }
  }

  clearForm() {
    this.editingId = null;
    this.newName = '';
    this.newPrice = null;
    this.newCategoryId = null;
    this.newImageUrl = '';
    this.newDescription = '';
  }

  /** POST /products/add for a new product, PUT /products/{id} for an edit. */
  saveProduct() {
    this.error = '';
    this.message = '';
    if (this.newName.trim() === '' || this.newPrice === null || this.newPrice <= 0) {
      this.error = 'Enter a name and a price bigger than 0.';
      return;
    }
    if (this.newCategoryId === null) {
      this.error = 'Choose a category.';
      return;
    }

    const name = this.newName.trim();
    const body: ApiProductRequest = {
      name: name,
      price: this.newPrice,
      description: this.newDescription.trim(),
      imageUrl: this.newImageUrl.trim(),
      categoryId: this.newCategoryId,
    };
    let request: Observable<unknown>;
    if (this.editingId === null) {
      request = this.productApi.create(body);
    } else {
      request = this.productApi.update(this.editingId, body);
    }

    this.saving = true;
    request.subscribe({
      next: () => {
        this.saving = false;
        this.message = name + ' was saved.';
        this.clearForm();
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.error = apiErrorMessage(error, 'Could not save the product.');
      },
    });
  }

  /** DELETE /products/{id} */
  remove(product: ApiProduct) {
    if (!confirm('Delete "' + product.name + '"?')) {
      return;
    }
    this.message = '';
    this.productApi.delete(product.id).subscribe({
      next: () => {
        this.message = product.name + ' was deleted.';
        if (this.editingId === product.id) {
          this.clearForm();
        }
        if (this.products.length === 1 && this.page > 1) {
          this.page = this.page - 1;
        }
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not delete the product.');
      },
    });
  }
}
