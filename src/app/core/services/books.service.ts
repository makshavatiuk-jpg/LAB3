import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of } from 'rxjs';

import { Book } from '../models/book.model';

interface LocalState {
  books: Book[];
  deletedIds: number[];
}

const STORAGE_KEY = 'slovo-books-state';

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);
  private readonly sourceUrl = 'books.json';

  list(): Observable<Book[]> {
    return this.http.get<Book[] | { books: Book[] }>(this.sourceUrl).pipe(
      map((data) => this.merge(Array.isArray(data) ? data : (data.books ?? []))),
    );
  }

  get(id: number): Observable<Book> {
    return this.list().pipe(
      map((books) => {
        const book = books.find((item) => item.id === id);
        if (!book) {
          throw new Error(`Книгу з id ${id} не знайдено`);
        }
        return book;
      }),
    );
  }

  create(book: Book): Observable<Book> {
    const state = this.readState();
    const saved: Book = { ...book, id: Date.now() };
    state.books.push(saved);
    this.writeState(state);
    return of(saved);
  }

  update(id: number, book: Book): Observable<Book> {
    const state = this.readState();
    const saved: Book = { ...book, id };
    const index = state.books.findIndex((item) => item.id === id);

    if (index >= 0) {
      state.books[index] = saved;
    } else {
      state.books.push(saved);
    }

    state.deletedIds = state.deletedIds.filter((item) => item !== id);
    this.writeState(state);
    return of(saved);
  }

  delete(id: number): Observable<void> {
    const state = this.readState();
    state.books = state.books.filter((item) => item.id !== id);
    if (!state.deletedIds.includes(id)) {
      state.deletedIds.push(id);
    }
    this.writeState(state);
    return of(void 0);
  }

  private merge(seed: Book[]): Book[] {
    const state = this.readState();
    const deleted = new Set(state.deletedIds);
    const overridden = new Set(state.books.map((book) => book.id));

    const initial = seed.filter(
      (book) => book.id !== undefined && !deleted.has(book.id) && !overridden.has(book.id),
    );

    return [...initial, ...state.books];
  }

  private readState(): LocalState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { books: [], deletedIds: [] };
      }

      const parsed = JSON.parse(raw) as Partial<LocalState>;
      return {
        books: Array.isArray(parsed.books) ? parsed.books : [],
        deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
      };
    } catch {
      return { books: [], deletedIds: [] };
    }
  }

  private writeState(state: LocalState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
    }
  }
}
