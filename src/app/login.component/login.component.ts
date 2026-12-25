import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { UserListService } from '../services/user-list.service';
import { apiErrorMessage } from '../services/api.config';
import { AuthRequest } from '../models/api.model';

const SAVED_LOGINS_KEY = 'nova_pc_saved_logins';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  isRegister = false;
  email = '';
  password = '';
  error = '';
  busy = false;

  savedLogins: AuthRequest[] = [];
  remember = false;

  constructor(
    private auth: AuthService,
    private cart: CartService,
    private userList: UserListService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.savedLogins = this.loadSavedLogins();
    if (this.savedLogins.length > 0) {
      this.useSavedLogin(this.savedLogins[0]);
    }
  }

  useSavedLogin(login: AuthRequest) {
    this.email = login.email;
    this.password = login.password;
    this.remember = true;
    this.error = '';
  }

  switchMode() {
    this.isRegister = !this.isRegister;
    this.error = '';
    this.email = '';
    this.password = '';
    this.remember = false;
  }

  submit() {
    this.error = '';
    if (this.email.trim() === '' || this.password.length < 6) {
      this.error = 'Enter your email and a password with at least 6 characters.';
      return;
    }
    if (this.isRegister && !this.email.includes('@')) {
      this.error = 'Enter a full email address, like name@example.com.';
      return;
    }

    const body = { email: this.email.trim(), password: this.password };
    let request = this.auth.login(body);
    if (this.isRegister) {
      request = this.auth.register(body);
    }

    this.busy = true;
    request.subscribe({
      next: () => {
        this.busy = false;
        this.updateSavedLogins(body);
        this.userList.remember(this.auth.getEmail());
        this.cart.loadCart();
        this.goBack();
      },
      error: (error: HttpErrorResponse) => {
        this.busy = false;
        if (!this.isRegister && (error.status === 400 || error.status === 401)) {
          this.error = 'Wrong email or password. If you are new here, create an account first.';
        } else if (this.isRegister && error.status === 400) {
          this.error = 'This account could not be created. The email may already be registered.';
        } else {
          this.error = apiErrorMessage(error, 'Something went wrong. Please try again.');
        }
      },
    });
  }

  private updateSavedLogins(login: AuthRequest) {
    const list: AuthRequest[] = [];
    if (this.remember) {
      list.push(login);
    }
    for (let i = 0; i < this.savedLogins.length; i++) {
      if (this.savedLogins[i].email.toLowerCase() !== login.email.toLowerCase()) {
        list.push(this.savedLogins[i]);
      }
    }
    this.savedLogins = list;
    try {
      localStorage.setItem(SAVED_LOGINS_KEY, JSON.stringify(list));
    } catch {}
  }

  private loadSavedLogins(): AuthRequest[] {
    try {
      const saved = localStorage.getItem(SAVED_LOGINS_KEY);
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch {}
    return [];
  }

  private goBack() {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl !== null) {
      this.router.navigateByUrl(returnUrl);
    } else {
      this.router.navigate(['/home']);
    }
  }
}
