import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Book } from '../../core/models/book.model';
import { BooksService } from '../../core/services/books.service';
import { FavoritesService } from '../../core/services/favorites.service';

@Component({
  selector: 'app-favorites',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
      <div>
        <h1 class="h2 mb-1">Обрані книги</h1>
        <p class="text-body-secondary mb-0">Позначте книгу в каталозі — вона з’явиться тут автоматично.</p>
      </div>
      <a routerLink="/books" class="btn btn-outline-primary">
        <i class="bi bi-grid me-1" aria-hidden="true"></i>До каталогу
      </a>
    </div>

    <div class="bg-body p-3 p-md-4 rounded-3 border">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>Обрано книг: <strong class="text-primary">{{ favorites.count() }}</strong></div>
        @if (favorites.count()) {
          <button type="button" class="btn btn-sm btn-outline-danger" (click)="favorites.clear()">Очистити вибір</button>
        }
      </div>

      @if (loading()) {
        <div class="alert alert-light border" role="status">Завантажуємо обрані книги…</div>
      } @else if (selected().length === 0) {
        <p class="text-body-secondary small mb-3">Книг ще не обрано. Позначте потрібну книгу в каталозі.</p>
      } @else {
        @for (book of selected(); track book.id ?? book.title) {
          <div class="favorite-row">
            <i class="bi bi-bookmark-check-fill text-primary" aria-hidden="true"></i>
            <div class="flex-grow-1">
              <strong>{{ book.title }}</strong>
              <small class="text-body-secondary d-block">{{ book.author }}</small>
            </div>
            <a class="btn btn-sm btn-outline-primary" [routerLink]="['/books', book.id]">Деталі</a>
            <button type="button" class="btn btn-sm btn-outline-danger" (click)="favorites.remove(book.id!)">Видалити</button>
          </div>
        }

        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
          <span class="fw-semibold">Обрано книг: {{ selected().length }}</span>
          <a routerLink="/order" class="btn btn-success">
            <i class="bi bi-send me-1" aria-hidden="true"></i>Перейти до замовлення
          </a>
        </div>
      }
    </div>
  `,
})
export class FavoritesComponent implements OnInit {
  private readonly service = inject(BooksService);

  readonly favorites = inject(FavoritesService);
  readonly books = signal<Book[]>([]);
  readonly loading = signal(true);

  readonly selected = computed(() => {
    const ids = new Set(this.favorites.ids());
    return this.books().filter((book) => book.id !== undefined && ids.has(book.id));
  });

  ngOnInit(): void {
    this.service.list().subscribe({
      next: (data) => {
        this.books.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
