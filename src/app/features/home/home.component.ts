import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BookStatsComponent } from '../books/book-stats.component';
import { BookOfDayComponent } from '../day/book-of-day.component';

@Component({
  selector: 'app-home',
  imports: [RouterLink, BookOfDayComponent, BookStatsComponent],
  template: `
    <section class="hero-bg p-4 p-lg-5 mb-4">
      <div class="row align-items-center g-4">
        <div class="col-12 col-lg-7">
          <span class="badge text-bg-warning text-dark mb-3">
            <i class="bi bi-clock-history me-1" aria-hidden="true"></i>Відкрита щодня 9:00–20:00
          </span>
          <h1 class="display-4 fw-bold">Бібліотека «Слово»</h1>
          <p class="lead mt-3">Місце, де можна знайти книги.</p>
          <div class="d-flex flex-wrap gap-2 mt-4">
            <a routerLink="/books" class="btn btn-primary btn-lg">
              <i class="bi bi-grid me-1" aria-hidden="true"></i>Переглянути каталог
            </a>
            <a routerLink="/order" class="btn btn-outline-dark btn-lg">
              <i class="bi bi-journal-plus me-1" aria-hidden="true"></i>Замовити книгу
            </a>
          </div>
          <p class="mt-4 mb-0 small text-body-secondary">
            <span class="badge bg-success">Безкоштовний доступ</span>
            <span class="badge bg-info text-dark">Книги щодня</span>
          </p>
        </div>
        <div class="col-12 col-lg-5 text-center">
          <div class="bg-body rounded-4 shadow p-5 d-inline-block">
            <i class="bi bi-book-half display-1 text-primary" aria-hidden="true"></i>
            <p class="small text-body-secondary mb-0">Читальний зал «Слово»</p>
          </div>
        </div>
      </div>
    </section>

    <section class="mb-4">
      <app-book-of-day></app-book-of-day>
    </section>

    <section class="mb-4">
      <h2 class="h4 mb-3"><i class="bi bi-bar-chart me-2 text-primary" aria-hidden="true"></i>Каталог у цифрах</h2>
      @defer (on viewport) {
        <app-book-stats></app-book-stats>
      } @placeholder {
        <div class="alert alert-light border mb-0">Завантажуємо статистику каталогу…</div>
      }
    </section>
  `,
})
export class HomeComponent {}
