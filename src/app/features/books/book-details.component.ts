import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Book } from '../../core/models/book.model';
import { BooksService } from '../../core/services/books.service';
import { FavoritesService } from '../../core/services/favorites.service';

@Component({
  selector: 'app-book-details',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div class="alert alert-light border" role="status">Завантажуємо книгу…</div>
    } @else if (error()) {
      <div class="alert alert-warning" role="alert">
        {{ error() }}
        <a routerLink="/books" class="btn btn-sm btn-outline-primary ms-2">До каталогу</a>
      </div>
    } @else if (book(); as item) {
      <nav class="mb-3" aria-label="Навігаційний шлях">
        <a routerLink="/books" class="text-decoration-none"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Каталог</a>
        <span class="text-body-secondary mx-2">/</span>
        <span>{{ item.title }}</span>
      </nav>

      <div class="row g-4">
        <div class="col-12 col-md-4">
          <img [src]="item.cover" class="img-fluid rounded-4 shadow" [alt]="'Обкладинка книги ' + item.title">
        </div>
        <div class="col-12 col-md-8">
          <span class="badge bg-secondary-subtle text-secondary-emphasis mb-2">{{ item.category }}</span>
          <h1 class="h2">{{ item.title }}</h1>
          <p class="lead">{{ item.author }}</p>
          <p class="text-body-secondary">{{ item.description }}</p>

          <dl class="row small">
            <dt class="col-sm-3">Рік видання</dt>
            <dd class="col-sm-9">{{ item.year }}</dd>
            <dt class="col-sm-3">Наявність</dt>
            <dd class="col-sm-9">{{ item.stock }} прим.</dd>
          </dl>

          <div class="d-flex flex-wrap gap-2 mt-4">
            <button type="button" class="btn" [class.btn-primary]="!favorites.isSelected(item.id)" [class.btn-outline-primary]="favorites.isSelected(item.id)" (click)="favorites.toggle(item)">
              <i class="bi bi-heart{{ favorites.isSelected(item.id) ? '-fill' : '' }} me-1" aria-hidden="true"></i>
              {{ favorites.isSelected(item.id) ? 'Прибрати з обраних' : 'Обрати книгу' }}
            </button>
            <a class="btn btn-outline-secondary" [routerLink]="['/books', item.id, 'edit']">
              <i class="bi bi-pencil me-1" aria-hidden="true"></i>Редагувати
            </a>
            <a class="btn btn-success" routerLink="/order">
              <i class="bi bi-send me-1" aria-hidden="true"></i>Замовити
            </a>
            <button type="button" class="btn btn-outline-danger" (click)="remove(item)">
              <i class="bi bi-trash me-1" aria-hidden="true"></i>Видалити
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class BookDetailsComponent implements OnInit {
  private readonly service = inject(BooksService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly favorites = inject(FavoritesService);
  readonly book = signal<Book | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isFinite(id)) {
      this.error.set('Некоректний ідентифікатор книги.');
      this.loading.set(false);
      return;
    }

    this.service.get(id).subscribe({
      next: (data) => {
        this.book.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Книгу не знайдено.');
        this.loading.set(false);
      },
    });
  }

  remove(book: Book): void {
    if (book.id === undefined || !confirm(`Видалити книгу «${book.title}»?`)) {
      return;
    }

    this.service.delete(book.id).subscribe({
      next: () => {
        this.favorites.remove(book.id!);
        void this.router.navigate(['/books']);
      },
      error: () => this.error.set('Не вдалося видалити книгу.'),
    });
  }
}
