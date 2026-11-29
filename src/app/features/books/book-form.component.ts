import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { BOOK_CATEGORIES, Book } from '../../core/models/book.model';
import { BooksService } from '../../core/services/books.service';

@Component({
  selector: 'app-book-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <nav class="mb-3" aria-label="Навігаційний шлях">
      <a routerLink="/books" class="text-decoration-none"><i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Каталог</a>
    </nav>

    <div class="row justify-content-center">
      <div class="col-12 col-lg-8">
        <div class="bg-body p-3 p-md-4 rounded-3 border">
          <h1 class="h3 mb-1">{{ editId ? 'Редагувати книгу' : 'Додати книгу' }}</h1>
          <p class="small text-body-secondary mb-4">Поля, позначені *, обов’язкові для заповнення.</p>

          @if (loading()) {
            <div class="alert alert-light border" role="status">Завантажуємо дані книги…</div>
          } @else if (error()) {
            <div class="alert alert-warning" role="alert">{{ error() }}</div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" for="title">Назва *</label>
                  <input id="title" class="form-control" [class.is-invalid]="invalid('title')" formControlName="title" placeholder="Кобзар">
                  @if (invalid('title')) {
                    <div class="invalid-feedback">Введіть назву (щонайменше 2 символи).</div>
                  }
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label fw-semibold" for="author">Автор *</label>
                  <input id="author" class="form-control" [class.is-invalid]="invalid('author')" formControlName="author" placeholder="Тарас Шевченко">
                  @if (invalid('author')) {
                    <div class="invalid-feedback">Введіть ім’я автора (щонайменше 2 символи).</div>
                  }
                </div>

                <div class="col-12 col-md-4">
                  <label class="form-label fw-semibold" for="category">Категорія *</label>
                  <select id="category" class="form-select" formControlName="category">
                    @for (item of categories; track item) {
                      <option [value]="item">{{ item }}</option>
                    }
                  </select>
                </div>

                <div class="col-12 col-md-4">
                  <label class="form-label fw-semibold" for="year">Рік видання *</label>
                  <input id="year" type="number" class="form-control" [class.is-invalid]="invalid('year')" formControlName="year">
                  @if (invalid('year')) {
                    <div class="invalid-feedback">Вкажіть коректний рік.</div>
                  }
                </div>

                <div class="col-12 col-md-3">
                  <label class="form-label fw-semibold" for="stock">Кількість *</label>
                  <input id="stock" type="number" class="form-control" [class.is-invalid]="invalid('stock')" formControlName="stock" min="0">
                  @if (invalid('stock')) {
                    <div class="invalid-feedback">Значення не може бути від’ємним.</div>
                  }
                </div>

                <div class="col-12 col-md-9">
                  <label class="form-label fw-semibold" for="cover">URL обкладинки *</label>
                  <input id="cover" type="url" class="form-control" [class.is-invalid]="invalid('cover')" formControlName="cover" placeholder="https://...">
                  @if (invalid('cover')) {
                    <div class="invalid-feedback">Введіть URL обкладинки.</div>
                  }
                </div>

                <div class="col-12">
                  <label class="form-label fw-semibold" for="description">Опис</label>
                  <textarea id="description" class="form-control" rows="3" [class.is-invalid]="invalid('description')" formControlName="description"></textarea>
                  @if (invalid('description')) {
                    <div class="invalid-feedback">Опис має бути не довшим за 400 символів.</div>
                  }
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2 mt-4">
                <button type="submit" class="btn btn-success px-4" [disabled]="form.invalid || saving()">
                  <i class="bi bi-check2 me-1" aria-hidden="true"></i>{{ saving() ? 'Зберігаємо…' : 'Зберегти' }}
                </button>
                <a routerLink="/books" class="btn btn-outline-secondary">Скасувати</a>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class BookFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(BooksService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = BOOK_CATEGORIES;
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');

  editId: number | null = null;

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    author: ['', [Validators.required, Validators.minLength(2)]],
    category: [BOOK_CATEGORIES[0], Validators.required],
    year: [new Date().getFullYear(), [Validators.required, Validators.min(1500), Validators.max(new Date().getFullYear())]],
    description: ['', Validators.maxLength(400)],
    cover: ['', [Validators.required]],
    stock: [1, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      return;
    }

    this.editId = id;
    this.loading.set(true);
    this.service.get(id).subscribe({
      next: (book: Book) => {
        this.form.patchValue(book);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Не вдалося завантажити книгу для редагування.');
        this.loading.set(false);
      },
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

    this.saving.set(true);
    this.error.set('');
    const payload = this.form.getRawValue();
    const request = this.editId ? this.service.update(this.editId, payload) : this.service.create(payload);

    request.subscribe({
      next: (saved) => {
        this.saving.set(false);
        void this.router.navigate(['/books', saved.id]);
      },
      error: () => {
        this.error.set('Не вдалося зберегти книгу. Спробуйте ще раз.');
        this.saving.set(false);
      },
    });
  }
}
