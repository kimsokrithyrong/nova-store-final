import { Component, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductServices } from '../../services/product.services';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { apiErrorMessage } from '../../services/api.config';
import { ProductModel } from '../../models/product.model';
import { ProductImage } from '../../shared/product-image/product-image';
import { PhotoPicker } from '../../shared/photo-picker/photo-picker';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink, ProductImage, PhotoPicker],
  templateUrl: './product.detail.html',
  styleUrl: './product.detail.css',
})
export class ProductDetail implements OnInit {
  product?: ProductModel;
  editModel?: ProductModel;
  variantsText = '';
  editPhotos: string[] = [];
  editError = '';

  mainPhoto = '';

  selectedVariant: string | null = null;
  quantity = 1;
  isEditing = false;
  message = '';

  readonly printedOn = new Date();

  constructor(
    public service: ProductServices,
    private cart: CartService,
    private route: ActivatedRoute,
    private router: Router,
    public auth: AuthService
  ) {}

  /** Laptops and custom PCs have memory. Other products use the same field for a short key spec. */
  isComputer(): boolean {
    if (!this.product) {
      return false;
    }
    return this.product.type === 'laptop' || this.product.type === 'custom-pc';
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const productId = id ? Number.parseInt(id, 10) : 0;

    // Wait for the answer of the API, then show the product.
    this.service.load(() => {
      this.product = this.service.getProductById(productId);

      if (this.product) {
        this.mainPhoto = this.product.image;
      }
      if (this.product && this.product.variants.length > 0) {
        this.selectedVariant = this.product.variants[0];
      }
    });
  }

  currentPrice(): number {
    if (!this.product) {
      return 0;
    }
    if (this.selectedVariant === null) {
      return this.service.salePrice(this.product);
    }
    return this.service.priceOf(this.product, this.selectedVariant);
  }

  fullPrice(): number {
    if (!this.product) {
      return 0;
    }
    if (this.selectedVariant === null) {
      return this.product.price;
    }
    return this.service.fullPriceOf(this.product, this.selectedVariant);
  }

  chooseVariant(variant: string) {
    this.selectedVariant = variant;
  }

  printSpecSheet() {
    window.print();
  }

  addToCart() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (!this.product || this.selectedVariant === null) {
      this.message = 'Please choose an option first.';
      return;
    }
    if (!Number.isInteger(this.quantity) || this.quantity < 1) {
      this.message = 'Enter a whole number, 1 or more.';
      return;
    }
    const added = this.cart.addToCart(this.product, this.selectedVariant, this.quantity);
    if (!added) {
      this.message = `Not enough stock. We have ${this.product.stock}, including any already in your cart.`;
      return;
    }
    this.message = `Added ${this.quantity} x ${this.product.name} (${this.selectedVariant}) to your cart.`;
  }

  startEdit() {
    if (!this.product) return;
    this.editModel = { ...this.product, variants: [...this.product.variants] };
    this.editModel.discount = this.service.discountOf(this.product);
    this.editPhotos = this.service.photosOf(this.product);
    this.editError = '';
    this.variantsText = this.product.variants.join(', ');
    this.isEditing = true;
    this.message = '';
  }

  cancelEdit() {
    this.isEditing = false;
    this.editModel = undefined;
  }

  saveEdit() {
    if (!this.editModel) return;

    this.editError = '';
    if (this.editModel.name.trim() === '' || !(this.editModel.price > 0)) {
      this.editError = 'Enter a name and a price bigger than 0.';
      return;
    }
    if (!Number.isInteger(this.editModel.stock) || this.editModel.stock < 0) {
      this.editError = 'Stock must be a whole number, 0 or more.';
      return;
    }
    const discount = this.service.discountOf(this.editModel);
    if (discount < 0 || discount > 99) {
      this.editError = 'The discount must be from 0 to 99.';
      return;
    }
    this.editModel.discount = discount;

    this.editModel.photos = this.editPhotos;
    this.editModel.image = '';
    if (this.editPhotos.length > 0) {
      this.editModel.image = this.editPhotos[0];
    }

    const rawPieces = this.variantsText.split(',');
    const cleanedVariants: string[] = [];
    for (let i = 0; i < rawPieces.length; i++) {
      const trimmed = rawPieces[i].trim();
      if (trimmed.length > 0) {
        cleanedVariants.push(trimmed);
      }
    }
    this.editModel.variants = cleanedVariants;

    this.service.updateProduct(this.editModel).subscribe({
      next: (saved) => {
        this.showSaved(saved);
      },
      error: (error: HttpErrorResponse) => {
        this.editError = apiErrorMessage(error, 'Could not save the changes.');
      },
    });
  }

  private showSaved(saved: ProductModel) {
    this.product = saved;
    this.mainPhoto = saved.image;
    this.isEditing = false;
    this.message = 'Changes saved.';

    let currentSelection = '';
    if (this.selectedVariant !== null) {
      currentSelection = this.selectedVariant;
    }

    if (!saved.variants.includes(currentSelection)) {
      if (saved.variants.length > 0) {
        this.selectedVariant = saved.variants[0];
      } else {
        this.selectedVariant = null;
      }
    }
  }

  deleteProduct() {
    if (!this.product) return;
    if (!confirm('Delete "' + this.product.name + '"?')) return;
    this.service.deleteProduct(this.product.id).subscribe({
      next: () => {
        this.router.navigate(['/products']);
      },
      error: (error: HttpErrorResponse) => {
        this.message = apiErrorMessage(error, 'Could not delete the item.');
      },
    });
  }
}
