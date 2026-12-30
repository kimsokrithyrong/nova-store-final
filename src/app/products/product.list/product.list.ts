import { DecimalPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductServices } from '../../services/product.services';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { apiErrorMessage } from '../../services/api.config';
import { ProductModel } from '../../models/product.model';
import { PRODUCT_TYPES } from '../../models/product-types';
import { ProductImage } from '../../shared/product-image/product-image';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [DecimalPipe, RouterLink, FormsModule, ProductImage],
  templateUrl: './product.list.html',
  styleUrl: './product.list.css',
})
export class ProductList implements OnInit {
  private currentType: string = 'all';
  private searchText: string = '';
  private currentBrand: string = 'All';
  private currentSort: string = 'name';
  private idPendingDelete: number | null = null;
  private message: string = '';
  error = '';

  minPrice: number | null = null;
  maxPrice: number | null = null;

  pageSize = 9;
  private currentPage = 1;

  private amounts: { [id: number]: number } = {};

  readonly printedOn = new Date();

  constructor(
    public service: ProductServices,
    private cart: CartService,
    private route: ActivatedRoute,
    private router: Router,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.service.load();
    this.route.queryParamMap.subscribe((params) => {
      const type = params.get('type');
      this.currentType = 'all';
      for (let i = 0; i < PRODUCT_TYPES.length; i++) {
        if (PRODUCT_TYPES[i].value === type) {
          this.currentType = type;
        }
      }
      this.currentBrand = 'All';
      this.currentPage = 1;
    });
  }

  typeFilter(): string {
    return this.currentType;
  }

  searchTerm(): string {
    return this.searchText;
  }

  setSearchTerm(value: string) {
    this.searchText = value;
    this.currentPage = 1;
  }

  selectedBrand(): string {
    return this.currentBrand;
  }

  setSelectedBrand(value: string) {
    this.currentBrand = value;
    this.currentPage = 1;
  }

  sortBy(): string {
    return this.currentSort;
  }

  setSortBy(value: string) {
    this.currentSort = value;
    this.currentPage = 1;
  }

  setMinPrice(value: number | null) {
    this.minPrice = value;
    this.currentPage = 1;
  }

  setMaxPrice(value: number | null) {
    this.maxPrice = value;
    this.currentPage = 1;
  }

  setPageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
  }

  amountOf(item: ProductModel): number {
    if (this.amounts[item.id] === undefined) {
      return 1;
    }
    return this.amounts[item.id];
  }

  changeAmount(item: ProductModel, change: number) {
    this.amounts[item.id] = this.amountOf(item) + change;
  }

  totalPages(): number {
    const pages = Math.ceil(this.filteredProducts().length / this.pageSize);
    if (pages < 1) {
      return 1;
    }
    return pages;
  }

  page(): number {
    if (this.currentPage > this.totalPages()) {
      return this.totalPages();
    }
    return this.currentPage;
  }

  goToPage(page: number) {
    this.currentPage = page;
  }

  /** Only the products that belong on the current page. */
  pagedProducts(): ProductModel[] {
    const all = this.filteredProducts();
    const start = (this.page() - 1) * this.pageSize;
    const result: ProductModel[] = [];
    for (let i = start; i < start + this.pageSize && i < all.length; i++) {
      result.push(all[i]);
    }
    return result;
  }

  productToDeleteId(): number | null {
    return this.idPendingDelete;
  }

  addedMessage(): string {
    return this.message;
  }

  heading(): string {
    for (let i = 0; i < PRODUCT_TYPES.length; i++) {
      if (PRODUCT_TYPES[i].value === this.currentType) {
        return PRODUCT_TYPES[i].label;
      }
    }
    return 'Everything in the store';
  }

  brands(): string[] {
    const brandList: string[] = ['All'];
    const allProducts = this.service.products;

    for (let i = 0; i < allProducts.length; i++) {
      const product = allProducts[i];
      const matchesType = this.currentType === 'all' || product.type === this.currentType;
      if (matchesType && !brandList.includes(product.brand)) {
        brandList.push(product.brand);
      }
    }

    const rest = brandList.slice(1);
    rest.sort();
    return ['All'].concat(rest);
  }

  filteredProducts(): ProductModel[] {
    const term = this.searchText.trim().toLowerCase();
    const allProducts = this.service.products;
    const matches: ProductModel[] = [];

    for (let i = 0; i < allProducts.length; i++) {
      const product = allProducts[i];

      const matchesType = this.currentType === 'all' || product.type === this.currentType;
      const matchesBrand = this.currentBrand === 'All' || product.brand === this.currentBrand;

      let matchesPrice = true;
      if (this.minPrice !== null && this.service.salePrice(product) < this.minPrice) {
        matchesPrice = false;
      }
      if (this.maxPrice !== null && this.service.salePrice(product) > this.maxPrice) {
        matchesPrice = false;
      }

      let matchesTerm = true;
      if (term !== '') {
        const inName = product.name.toLowerCase().includes(term);
        const inBrand = product.brand.toLowerCase().includes(term);
        const inCategory = product.category.toLowerCase().includes(term);
        const inCpu = product.cpu.toLowerCase().includes(term);
        matchesTerm = inName || inBrand || inCategory || inCpu;
      }

      if (matchesType && matchesBrand && matchesPrice && matchesTerm) {
        matches.push(product);
      }
    }

    return this.sortProducts(matches);
  }

  private sortProducts(list: ProductModel[]): ProductModel[] {
    const sorted = list.slice();

    for (let i = 0; i < sorted.length; i++) {
      for (let j = 0; j < sorted.length - 1; j++) {
        let shouldSwap = false;

        if (this.currentSort === 'price-low') {
          shouldSwap = this.service.salePrice(sorted[j]) > this.service.salePrice(sorted[j + 1]);
        } else if (this.currentSort === 'price-high') {
          shouldSwap = this.service.salePrice(sorted[j]) < this.service.salePrice(sorted[j + 1]);
        } else {
          shouldSwap = sorted[j].name.localeCompare(sorted[j + 1].name) > 0;
        }

        if (shouldSwap) {
          const temp = sorted[j];
          sorted[j] = sorted[j + 1];
          sorted[j + 1] = temp;
        }
      }
    }

    return sorted;
  }

  specLine(item: ProductModel): string {
    const parts: string[] = [];
    if (item.cpu) {
      parts.push(item.cpu);
    }
    if (item.ram) {
      parts.push(item.ram);
    }
    if (item.storage) {
      parts.push(item.storage);
    }
    if (item.display) {
      parts.push(item.display);
    }
    return parts.join(' / ');
  }

  shownStockValue(): number {
    const shown = this.filteredProducts();
    let total = 0;
    for (let i = 0; i < shown.length; i++) {
      total = total + this.service.salePrice(shown[i]) * shown[i].stock;
    }
    return total;
  }

  printPriceList() {
    window.print();
  }

  quickAdd(item: ProductModel) {
    // Visitors can look, but only people with an account can use the cart.
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (item.stock <= 0 || item.variants.length === 0) {
      return;
    }
    const amount = this.amountOf(item);
    const added = this.cart.addToCart(item, item.variants[0], amount);
    if (added) {
      this.message = amount + ' x ' + item.name + ' (' + item.variants[0] + ') added to cart.';
      this.amounts[item.id] = 1;
    } else {
      this.message = 'Not enough stock. We have ' + item.stock + ' of ' + item.name + ', including any already in your cart.';
    }
    setTimeout(() => {
      this.message = '';
    }, 2500);
  }

  promptDelete(id: number) {
    this.idPendingDelete = id;
  }

  cancelDelete() {
    this.idPendingDelete = null;
  }

  deleteProduct(id: number) {
    this.error = '';
    this.idPendingDelete = null;
    this.service.deleteProduct(id).subscribe({
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not delete the product.');
      },
    });
  }

  resetShop() {
    if (!confirm('Put back the products the shop started with? Items you added and changes you made will be lost.')) {
      return;
    }
    this.error = '';
    this.service.resetToDefault().subscribe({
      error: (error: HttpErrorResponse) => {
        this.error = apiErrorMessage(error, 'Could not reset the products.');
      },
    });
  }
}
