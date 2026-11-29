import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Book } from '../../core/models/book.model';
import { BooksService } from '../../core/services/books.service';
import { FavoritesService } from '../../core/services/favorites.service';

@Component({
  selector: 'app-books-list',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
      <div>
        <h1 class="h2 mb-1">Каталог книг</h1>
        <p class="text-body-secondary mb-0">Оберіть книгу, відкрийте деталі або додайте нову.</p>
      </div>
      <a routerLink="/books/new" class="btn btn-primary">
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>Додати книгу
      </a>
    </div>

    @if (loading()) {
      <div class="alert alert-light border" role="status">Завантажуємо каталог…</div>
    } @else if (error()) {
      <div class="alert alert-warning" role="alert">
        {{ error() }}
        <button type="button" class="btn btn-sm btn-outline-primary ms-2" (click)="load()">Повторити</button>
      </div>
    } @else {
      <div class="row g-3 mb-4">
        <div class="col-12 col-md-4">
          <label class="form-label small fw-semibold" for="category-filter">Категорія</label>
          <select
            id="category-filter"
            class="form-select"
            [ngModel]="category()"
            (ngModelChange)="onCategoryChange($event)"
          >
            <option value="">Усі категорії</option>
            @for (item of categories(); track item) {
              <option [value]="item">{{ item }}</option>
            }
          </select>
        </div>
        <div class="col-12 col-md-5">
          <label class="form-label small fw-semibold" for="search">Пошук</label>
          <input
            id="search"
            type="search"
            class="form-control"
            placeholder="Назва або автор"
            [ngModel]="query()"
            (ngModelChange)="onQueryChange($event)"
          >
        </div>
        <div class="col-12 col-md-3 d-flex align-items-end">
          <p class="small text-body-secondary mb-2">
            Знайдено: <strong class="text-primary">{{ filteredBooks().length }}</strong>
          </p>
        </div>
      </div>

      <div class="row g-4">
        @for (book of pagedBooks(); track book.id ?? book.title) {
          <div class="col-12 col-md-6 col-xl-4">
            <article class="card book-card h-100 shadow-sm border-0">
              <div class="ratio ratio-4x3 bg-body-tertiary">
                <img [src]="book.cover" class="card-img-top cover-img" [alt]="'Обкладинка книги ' + book.title">
              </div>
              <div class="card-body p-4">
                <span class="badge bg-secondary-subtle text-secondary-emphasis mb-2">{{ book.category }}</span>
                <h2 class="h5 card-title mb-1">
                  <a [routerLink]="['/books', book.id]" class="text-decoration-none">{{ book.title }}</a>
                </h2>
                <p class="card-text text-body-secondary small mb-2">{{ book.author }} · {{ book.year }}</p>
                <p class="card-text small">{{ book.description }}</p>
              </div>
              <div class="card-footer bg-transparent border-0 px-4 pb-4 pt-0 d-flex flex-wrap align-items-center gap-2">
                <div class="form-check flex-grow-1">
                  <input
                    id="pick-{{ book.id }}"
                    class="form-check-input track-checkbox"
                    type="checkbox"
                    [checked]="favorites.isSelected(book.id)"
                    (change)="favorites.toggle(book)"
                  >
                  <label class="form-check-label small" for="pick-{{ book.id }}">Обрати книгу</label>
                </div>
                <a class="btn btn-sm btn-outline-primary" [routerLink]="['/books', book.id, 'edit']">Редагувати</a>
                <button type="button" class="btn btn-sm btn-outline-danger" (click)="remove(book)">Видалити</button>
              </div>
            </article>
          </div>
        } @empty {
          <div class="col-12">
            <div class="alert alert-light border mb-0">За цим фільтром книг не знайдено.</div>
          </div>
        }
      </div>

      @if (totalPages() > 1) {
        <nav class="mt-4" aria-label="Сторінки каталогу">
          <ul class="pagination justify-content-center">
            @for (page of pages(); track page) {
              <li class="page-item" [class.active]="page === pageNumber()">
                <button type="button" class="page-link" (click)="goToPage(page)">{{ page }}</button>
              </li>
            }
          </ul>
        </nav>
      }
    }
  `,
})
export class BooksListComponent implements OnInit {
  private readonly service = inject(BooksService);

  readonly favorites = inject(FavoritesService);
  readonly books = signal<Book[]>([]);
  readonly category = signal('');
  readonly query = signal('');
  readonly pageNumber = signal(1);
  readonly pageSize = 6;
  readonly loading = signal(true);
  readonly error = signal('');

  readonly categories = computed(() =>
    [...new Set(this.books().map((book) => book.category))].sort((a, b) => a.localeCompare(b, 'uk')),
  );

  readonly filteredBooks = computed(() => {
    const selected = this.category().trim().toLowerCase();
    const search = this.query().trim().toLowerCase();

    return this.books().filter((book) => {
      const matchesCategory = !selected || book.category.toLowerCase() === selected;
      const haystack = (book.title + ' ' + book.author).toLowerCase();
      return matchesCategory && (!search || haystack.includes(search));
    });
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredBooks().length / this.pageSize)));
  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, index) => index + 1));
  readonly pagedBooks = computed(() => {
    const start = (this.pageNumber() - 1) * this.pageSize;
    return this.filteredBooks().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service.list().subscribe({
      next: (data) => {
        this.books.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не вдалося завантажити каталог. Спробуйте ще раз.');
        this.loading.set(false);
      },
    });
  }

  onCategoryChange(value: string): void {
    this.category.set(value);
    this.pageNumber.set(1);
  }

  onQueryChange(value: string): void {
    this.query.set(value);
    this.pageNumber.set(1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageNumber.set(page);
    }
  }

  remove(book: Book): void {
    if (book.id === undefined || !confirm(`Видалити книгу «${book.title}» з каталогу?`)) {
      return;
    }

    this.service.delete(book.id).subscribe({
      next: () => {
        this.books.update((items) => items.filter((item) => item.id !== book.id));
        this.favorites.remove(book.id!);
      },
      error: () => this.error.set('Не вдалося видалити книгу.'),
    });
  }
}
