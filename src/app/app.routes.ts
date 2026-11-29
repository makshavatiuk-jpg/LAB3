import { Routes } from '@angular/router';

import { BookDetailsComponent } from './features/books/book-details.component';
import { BookFormComponent } from './features/books/book-form.component';
import { BooksListComponent } from './features/books/books-list.component';
import { BookOfDayComponent } from './features/day/book-of-day.component';
import { FaqComponent } from './features/faq/faq.component';
import { FavoritesComponent } from './features/favorites/favorites.component';
import { HomeComponent } from './features/home/home.component';
import { OrderComponent } from './features/order/order.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Бібліотека «Слово»' },
  { path: 'books', component: BooksListComponent, title: 'Каталог книг — Бібліотека «Слово»' },
  { path: 'books/new', component: BookFormComponent, title: 'Додати книгу — Бібліотека «Слово»' },
  { path: 'books/:id/edit', component: BookFormComponent, title: 'Редагувати книгу — Бібліотека «Слово»' },
  { path: 'books/:id', component: BookDetailsComponent, title: 'Книга — Бібліотека «Слово»' },
  { path: 'favorites', component: FavoritesComponent, title: 'Обрані книги — Бібліотека «Слово»' },
  { path: 'day', component: BookOfDayComponent, title: 'Книга дня — Бібліотека «Слово»' },
  { path: 'faq', component: FaqComponent, title: 'Поширені запитання — Бібліотека «Слово»' },
  { path: 'order', component: OrderComponent, title: 'Замовлення — Бібліотека «Слово»' },
  { path: '**', redirectTo: '' },
];
