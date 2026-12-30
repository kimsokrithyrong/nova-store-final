import { Component, Input } from '@angular/core';
import { ProductType } from '../../models/product.model';

@Component({
  selector: 'app-product-image',
  standalone: true,
  templateUrl: './product-image.html',
  styleUrl: './product-image.css',
})
export class ProductImage {
  @Input() color: string = 'Silver';
  @Input() type: ProductType = 'laptop';
  @Input() image: string = '';
  @Input() name: string = '';

  imageFailed = false;

  onImageError() {
    this.imageFailed = true;
  }

  get showPhoto(): boolean {
    return !!this.image && !this.imageFailed;
  }

  private colorMap: { [key: string]: string } = {
    silver: '#b9bec4',
    black: '#33373d',
    white: '#e6e8ea',
    grey: '#8e949b',
    gray: '#8e949b',
    blue: '#3d6fb4',
    red: '#c0483d',
    green: '#4c8b5a',
    gold: '#c9a24a',
  };

  get fill(): string {
    let colorName = 'grey';
    if (this.color) {
      colorName = this.color.toLowerCase();
    }

    if (this.colorMap[colorName]) {
      return this.colorMap[colorName];
    }
    return '#8e949b';
  }

  get shade(): string {
    let colorName = '';
    if (this.color) {
      colorName = this.color.toLowerCase();
    }

    if (colorName === 'white' || colorName === 'silver') {
      return '#9aa0a6';
    }
    return 'rgba(0,0,0,0.32)';
  }
}
