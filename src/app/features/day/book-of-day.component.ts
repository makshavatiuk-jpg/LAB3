import { Component, OnInit, inject, signal } from '@angular/core';

import { BookOfTheDay } from '../../core/models/book.model';
import { BookOfDayService } from '../../core/services/book-of-day.service';

@Component({
  selector: 'app-book-of-day',
  template: `
    <div class="bg-body p-3 p-md-4 rounded-3 border">
      <h2 class="h5 mb-3">
        <i class="bi bi-stars me-2 text-warning" aria-hidden="true"></i>Книга дня
      </h2>

      <div id="book-of-the-day" class="alert mb-0" [class.alert-light]="!book()" [class.alert-success]="!!book()" role="status" aria-live="polite">
        @if (loading()) {
          <div class="d-flex align-items-center gap-2">
            <div class="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true"></div>
            <span>Завантажуємо книгу дня…</span>
          </div>
        } @else if (book(); as value) {
          <div class="d-flex flex-wrap align-items-center gap-2">
            <i class="bi bi-stars text-warning fs-4" aria-hidden="true"></i>
            <div>
              <strong>{{ value.title }}</strong>
              <span class="text-body-secondary small ms-2">{{ value.author }} {{ value.year ? '(' + value.year + ')' : '' }}</span>
            </div>
          </div>
          <div class="small text-body-secondary mt-1">Книга дня з відкритого каталогу Open Library</div>
        } @else {
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <span class="text-body-secondary">{{ error() || 'Дані тимчасово недоступні.' }}</span>
            <button type="button" class="btn btn-sm btn-outline-primary" (click)="load()">Спробувати ще раз</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class BookOfDayComponent implements OnInit {
  private readonly service = inject(BookOfDayService);

  readonly book = signal<BookOfTheDay | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.book.set(null);

    this.service.load().subscribe({
      next: (value) => {
        this.book.set(value);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не вдалося отримати книгу дня. Показано резервну рекомендацію бібліотеки.');
        this.book.set({ title: 'Кобзар', author: 'Тарас Шевченко', year: 1840 });
        this.loading.set(false);
      },
    });
  }
}
