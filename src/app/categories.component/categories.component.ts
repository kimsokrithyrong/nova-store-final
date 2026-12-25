import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { CategoryApiService } from '../services/category-api.service';
import { AuthService } from '../services/auth.service';
import { apiErrorMessage } from '../services/api.config';
import { ApiCategory } from '../models/api.model';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  categories: ApiCategory[] = [];
  loading = false;
  saving = false;
  error = '';
  message = '';

  editId: number | null = null;
  name = '';
  description = '';

  constructor(private api: CategoryApiService, public auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  /** GET /products/categories */
  load() {
    this.loading = true;
    this.api.getAll().subscribe({
      next: (list) => {
        this.categories = list;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.error = apiErrorMessage(error, 'Could not load the categories.');
      },
    });
  }

  startEdit(category: ApiCategory) {
    this.editId = category.id;
    this.name = category.name;
    this.description = category.description;
    this.error = '';
    this.message = '';
  }

  clearForm() {
    this.editId = null;
    this.name = '';
    this.description = '';
  }

  save() {
    this.error = '';
    this.message = '';
    if (this.name.trim() === '') {
      this.error = 'Enter a category name.';
      return;
    }

    const body = { name: this.name.trim(), description: this.description.trim() };
    let request: Observable<unknown>;
    if (this.editId === null) {
      request = this.api.create(body);
    } else {
      request = this.api.update(this.editId, body);
    }

    this.saving = true;
    request.subscribe({
      next: () => {
        this.saving = false;
        this.message = body.name + ' was saved.';
        this.clearForm();
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.error = apiErrorMessage(error, 'Could not save the category.');
      },
    });
  }

  remove(category: ApiCategory) {
    if (!confirm('Delete "' + category.name + '"?')) {
      return;
    }
    this.error = '';
    this.message = '';
    this.api.delete(category.id).subscribe({
      next: () => {
        this.message = category.name + ' was deleted.';
        if (this.editId === category.id) {
          this.clearForm();
        }
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not delete the category.');
      },
    });
  }
}
