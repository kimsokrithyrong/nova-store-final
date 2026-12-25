import { Component } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import { FormsModule } from '@angular/forms';
import localeKm from '@angular/common/locales/km';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from './services/cart.service';
import { AuthService } from './services/auth.service';
import { API_DATA_LINK } from './services/api.config';

registerLocaleData(localeKm);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: 'app.html',
  styleUrl: 'app.css',
})
export class App {
  protected readonly title: string = 'Nova Store';

  protected apiLink = API_DATA_LINK;

  constructor(protected cart: CartService, protected auth: AuthService, private router: Router) {}

  logout() {
    this.auth.logout();
    this.router.navigate(['/home']);
  }
}
