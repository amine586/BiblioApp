import { Routes } from '@angular/router';
import { BookFormComponent } from './book-form.component';
import { HomeComponent } from './home.component';
import { BookListComponent } from './book-list.component';
import { ManageBooksComponent } from './manage-books.component';
import { LoginComponent } from './login.component';
import { RegisterComponent } from './register.component';
import { MyLoansComponent } from './my-loans.component';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';
import { loginGuard } from './login.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent, canActivate: [loginGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [loginGuard] },
  { path: 'books', component: BookListComponent, canActivate: [authGuard] },
  { path: 'my-loans', component: MyLoansComponent, canActivate: [authGuard] },
  { path: 'manage-books', component: ManageBooksComponent, canActivate: [authGuard, adminGuard] },
  { path: 'add-book', component: BookFormComponent, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: '' }  // Fallback route for invalid URLs
];
