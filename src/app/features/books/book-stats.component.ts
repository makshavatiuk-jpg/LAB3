import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';

import { Book } from '../../core/models/book.model';
import { BooksService } from '../../core/services/books.service';

@Component({
  selector: 'app-book-stats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div class="alert alert-light border" role="status">Рахуємо книги…</div>
    } @else if (error()) {
      <div class="alert alert-warning" role="alert">{{ error() }}</div>
    } @else {
      <div class="row g-3">
        <div class="col-12 col-md-4">
          <div class="card h-100 border-0 shadow-sm text-center p-3">
            <span class="display-6 fw-bold text-primary">{{ total() }}</span>
            <span class="small text-body-secondary">книг у каталозі</span>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card h-100 border-0 shadow-sm text-center p-3">
            <span class="display-6 fw-bold text-success">{{ totalCopies() }}</span>
            <span class="small text-body-secondary">примірників усього</span>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="card h-100 border-0 shadow-sm p-3">
            @for (item of byCategory(); track item.category) {
              <div class="d-flex justify-content-between small">
                <span>{{ item.category }}</span>
                <span class="fw-semibold">{{ item.count }}</span>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class BookStatsComponent implements OnInit {
  private readonly service = inject(BooksService);

  readonly books = signal<Book[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly total = computed(() => this.books().length);
  readonly totalCopies = computed(() => this.books().reduce((sum, book) => sum + book.stock, 0));
  readonly byCategory = computed(() => {
    const counts = new Map<string, number>();
    for (const book of this.books()) {
      counts.set(book.category, (counts.get(book.category) ?? 0) + 1);
    }
    return Array.from(counts, ([category, count]) => ({ category, count }));
  });

  ngOnInit(): void {
    this.service.list().subscribe({
      next: (data) => {
        this.books.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не вдалося завантажити статистику.');
        this.loading.set(false);
      },
    });
  }
}
