import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductServices } from '../../../services/product.services';
import { ProductType } from '../../../models/product.model';
import { PhotoPicker } from '../../../shared/photo-picker/photo-picker';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [FormsModule, PhotoPicker],
  templateUrl: './add.html',
  styleUrl: './add.css',
})
export class AddComponent {
  type: ProductType = 'laptop';
  name = '';
  brand = '';
  price: number | null = null;
  category = 'Laptops';
  color = 'Silver';
  cpu = '';
  ram = '';
  storage = '';
  display = '';
  photos: string[] = [];
  discount: number | null = 0;
  variantsText = 'Standard';
  stock: number | null = 10;
  description = '';

  error = '';
  success = '';

  laptopCategories = ['Laptops', 'Gaming laptops', 'Business laptops'];
  tabletCategories = ['Tablets'];
  accessoryCategories = ['Mobile Accessories', 'Headphones', 'Chargers', 'Keyboards and mice', 'Storage'];
  colors = ['Silver', 'Black', 'White', 'Grey', 'Space Grey', 'Blue', 'Red', 'Green', 'Gold'];

  constructor(private productService: ProductServices, private router: Router) {}

  get categories(): string[] {
    if (this.type === 'tablet') return this.tabletCategories;
    if (this.type === 'accessory') return this.accessoryCategories;
    return this.laptopCategories;
  }

  get isComputer(): boolean {
    return this.type === 'laptop' || this.type === 'tablet';
  }

  onTypeChange() {
    this.category = this.categories[0];
    if (this.type === 'accessory') {
      this.cpu = '';
      this.storage = '';
    }
  }

  onSubmit() {
    this.error = '';
    this.success = '';

    if (!this.name.trim() || !this.brand.trim()) {
      this.error = 'Name and brand are required.';
      return;
    }
    if (this.price === null || this.price <= 0) {
      this.error = 'Enter a price bigger than 0.';
      return;
    }

    let discountAmount = 0;
    if (this.discount !== null) {
      discountAmount = this.discount;
    }
    if (discountAmount < 0 || discountAmount > 99) {
      this.error = 'The discount must be from 0 to 99.';
      return;
    }

    const rawPieces = this.variantsText.split(',');
    const variants: string[] = [];
    for (let i = 0; i < rawPieces.length; i++) {
      const trimmed = rawPieces[i].trim();
      if (trimmed.length > 0) {
        variants.push(trimmed);
      }
    }

    if (variants.length === 0) {
      this.error = 'Enter at least one option, for example: Standard';
      return;
    }

    let stockAmount = 0;
    if (this.stock !== null) {
      stockAmount = this.stock;
    }
    if (!Number.isInteger(stockAmount) || stockAmount < 0) {
      this.error = 'Stock must be a whole number, 0 or more.';
      return;
    }

    let descriptionText = this.description.trim();
    if (descriptionText === '') {
      descriptionText = 'No description yet.';
    }

    let mainPhoto = '';
    if (this.photos.length > 0) {
      mainPhoto = this.photos[0];
    }

    const saved = this.productService.addProduct({
      id: 0,
      type: this.type,
      name: this.name.trim(),
      brand: this.brand.trim(),
      price: this.price,
      category: this.category,
      color: this.color,
      cpu: this.cpu.trim(),
      ram: this.ram.trim(),
      storage: this.storage.trim(),
      display: this.display.trim(),
      image: mainPhoto,
      photos: this.photos,
      variants: variants,
      stock: stockAmount,
      discount: discountAmount,
      description: descriptionText,
    });
    if (!saved) {
      this.error = 'The browser has no room left. Remove a photo and try again.';
      return;
    }

    this.success = `${this.name} was saved to local storage.`;
    this.resetForm();
  }

  resetForm() {
    this.name = '';
    this.brand = '';
    this.price = null;
    this.color = 'Silver';
    this.cpu = '';
    this.ram = '';
    this.storage = '';
    this.display = '';
    this.photos = [];
    this.discount = 0;
    this.stock = 10;
    this.description = '';
    this.onTypeChange();
  }

  goToList() {
    this.router.navigate(['/products'], { queryParams: { type: this.type } });
  }
}
