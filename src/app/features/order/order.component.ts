import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Book } from '../../core/models/book.model';
import { BooksService } from '../../core/services/books.service';
import { FavoritesService } from '../../core/services/favorites.service';

interface OrderResult {
  type: 'success' | 'warning';
  text: string;
}

@Component({
  selector: 'app-order',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1 class="h2 mb-4">Замовлення книги</h1>

    <div class="row g-4 align-items-start">
      <div class="col-12 col-lg-8">
        <form class="bg-body p-3 p-md-4 rounded-3 border" [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="row g-3">
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold" for="name">Ім’я *</label>
              <input id="name" class="form-control" [class.is-invalid]="invalid('name')" formControlName="name" placeholder="Введіть ім’я" autocomplete="name">
              @if (invalid('name')) {
                <div class="invalid-feedback">Введіть ім’я (щонайменше 2 символи).</div>
              }
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold" for="email">Email *</label>
              <input id="email" type="email" class="form-control" [class.is-invalid]="invalid('email')" formControlName="email" placeholder="Введіть email" autocomplete="email">
              @if (invalid('email')) {
                <div class="invalid-feedback">Введіть коректну email-адресу.</div>
              }
            </div>
          </div>

          <div class="mt-4">
            <label class="form-label fw-semibold">Книги з вашого вибору</label>
            <div class="bg-body-tertiary p-3 rounded-3 border">
              @if (availableBooks().length === 0) {
                <p class="small text-body-secondary mb-0">
                  Спочатку оберіть книги в каталозі — вони з’являться тут автоматично.
                  <a routerLink="/books">Перейти до каталогу</a>
                </p>
              } @else {
                <div formArrayName="books">
                  @for (book of availableBooks(); track book.id ?? book.title; let index = $index) {
                    <div class="form-check mb-2">
                      <input
                        class="form-check-input"
                        type="checkbox"
                        [id]="'order-book-' + index"
                        [formControlName]="index"
                      >
                      <label class="form-check-label small" [for]="'order-book-' + index">
                        {{ book.title }} — {{ book.author }}
                      </label>
                    </div>
                  }
                </div>
              }
            </div>
          </div>

          <div class="form-check mt-4 mb-4">
            <input id="agree" class="form-check-input" [class.is-invalid]="invalid('agree')" type="checkbox" formControlName="agree">
            <label class="form-check-label" for="agree">Погоджуюся з правилами бібліотеки</label>
            @if (invalid('agree')) {
              <div class="invalid-feedback">Потрібно погодитися з правилами.</div>
            }
          </div>

          <button type="submit" class="btn btn-success btn-lg px-4">
            <i class="bi bi-send me-1" aria-hidden="true"></i>Надіслати заявку
          </button>

          @if (result(); as message) {
            <div class="alert mt-3 mb-0" [class.alert-success]="message.type === 'success'" [class.alert-warning]="message.type === 'warning'" role="status" aria-live="polite">
              {{ message.text }}
            </div>
          }
        </form>
      </div>
    </div>
  `,
})
export class OrderComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(BooksService);

  readonly favorites = inject(FavoritesService);
  readonly availableBooks = signal<Book[]>([]);
  readonly result = signal<OrderResult | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    agree: [false, Validators.requiredTrue],
    books: this.fb.nonNullable.array<boolean>([]),
  });

  ngOnInit(): void {
    this.service.list().subscribe({
      next: (data) => {
        const ids = new Set(this.favorites.ids());
        const chosen = data.filter((book) => book.id !== undefined && ids.has(book.id));
        this.availableBooks.set(chosen);

        const controls = this.form.controls.books;
        controls.clear();
        chosen.forEach(() => controls.push(this.fb.nonNullable.control(true)));
      },
      error: () => this.result.set({ type: 'warning', text: 'Не вдалося завантажити обрані книги.' }),
    });
  }

  invalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.touched && control.invalid;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const chosen = this.availableBooks().filter((_, index) => values.books[index]);

    if (chosen.length === 0) {
      this.result.set({ type: 'warning', text: 'Оберіть хоча б одну книгу для замовлення.' });
      return;
    }

    const names = chosen.map((book) => book.title).join(', ');
    this.result.set({
      type: 'success',
      text: `Заявку прийнято! Книги: ${names}. Ми зв’яжемося з вами найближчим часом.`,
    });
  }
}
