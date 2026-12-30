import { Component, OnInit } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import { FormsModule } from '@angular/forms';
import localeKm from '@angular/common/locales/km';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from './services/cart.service';
import { AuthService } from './services/auth.service';
import { ProductServices } from './services/product.services';
import { API_DATA_LINK, SWAGGER_LINK } from './services/api.config';

registerLocaleData(localeKm);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: 'app.html',
  styleUrl: 'app.css',
})
export class App implements OnInit {
  protected readonly title: string = 'Nova Store';

  protected apiLink = API_DATA_LINK;
  protected swaggerLink = SWAGGER_LINK;

  constructor(
    protected cart: CartService,
    protected auth: AuthService,
    protected products: ProductServices,
    private router: Router
  ) {}

  // The menu needs the products, because it only shows the groups that are not empty.
  ngOnInit() {
    this.products.load();
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/home']);
  }
}
