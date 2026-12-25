import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductServices } from '../services/product.services';
import { ProductImage } from '../shared/product-image/product-image';
import { ProductModel } from '../models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductImage],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  constructor(public service: ProductServices, private router: Router) {}

  private cheapestFour(list: ProductModel[]): ProductModel[] {
    const sorted: ProductModel[] = list.slice();

    // A simple bubble sort: keep swapping neighbours that are in the wrong
    // order until nothing needs to be swapped anymore.
    for (let i = 0; i < sorted.length; i++) {
      for (let j = 0; j < sorted.length - 1; j++) {
        if (this.service.salePrice(sorted[j]) > this.service.salePrice(sorted[j + 1])) {
          const temp = sorted[j];
          sorted[j] = sorted[j + 1];
          sorted[j + 1] = temp;
        }
      }
    }

    const topFour: ProductModel[] = [];
    for (let i = 0; i < sorted.length && i < 4; i++) {
      topFour.push(sorted[i]);
    }
    return topFour;
  }

  featuredLaptops(): ProductModel[] {
    return this.cheapestFour(this.service.getByType('laptop'));
  }

  featuredTablets(): ProductModel[] {
    return this.cheapestFour(this.service.getByType('tablet'));
  }

  laptopCount(): number {
    return this.service.getByType('laptop').length;
  }

  tabletCount(): number {
    return this.service.getByType('tablet').length;
  }

  accessoryCount(): number {
    return this.service.getByType('accessory').length;
  }

  goTo(type: string) {
    this.router.navigate(['/products'], { queryParams: { type: type } });
  }
}
