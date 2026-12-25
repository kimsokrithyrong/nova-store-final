import { Routes } from '@angular/router';
import { HomeComponent } from './home.component/home.component';
import { AboutComponent } from './about.component/about.component';
import { ContactComponent } from './contact.component/contact.component';
import { ProductList } from './products/product.list/product.list';
import { ProductDetail } from './products/product.detail/product.detail';
import { AddComponent } from './add/product/add/add';
import { CartComponent } from './cart.component/cart.component';
import { LoginComponent } from './login.component/login.component';
import { CategoriesComponent } from './categories.component/categories.component';
import { OnlineComponent } from './online.component/online.component';
import { AccountComponent } from './account.component/account.component';
import { OrdersComponent } from './orders.component/orders.component';
import { CheckoutComponent } from './checkout.component/checkout.component';
import { AdminComponent } from './admin.component/admin.component';
import { CustomerGuard } from './services/customer.guard';
import { AuthGuard } from './services/auth.guard';
import { AdminGuard } from './services/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'products', component: ProductList },
  { path: 'products/detail/:id', component: ProductDetail },
  { path: 'add', component: AddComponent, canActivate: [AdminGuard] },
  { path: 'cart', component: CartComponent, canActivate: [CustomerGuard] },
  { path: 'checkout', component: CheckoutComponent, canActivate: [CustomerGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [AdminGuard] },
  { path: 'orders', component: OrdersComponent, canActivate: [AuthGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'account', component: AccountComponent, canActivate: [AuthGuard] },
  { path: 'online', component: OnlineComponent },
  { path: 'categories', component: CategoriesComponent },
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: '**', redirectTo: 'home' },
];
