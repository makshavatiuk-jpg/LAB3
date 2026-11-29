import { Injectable, computed, signal } from '@angular/core';

import { Book } from '../models/book.model';

const STORAGE_KEY = 'slovo-favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<number[]>(this.restore());

  readonly ids = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  isSelected(id: number | undefined): boolean {
    return id !== undefined && this.state().includes(id);
  }

  toggle(book: Book): void {
    if (book.id === undefined) {
      return;
    }

    this.state.update((ids) =>
      ids.includes(book.id!) ? ids.filter((id) => id !== book.id) : [...ids, book.id!],
    );
    this.persist();
  }

  remove(id: number): void {
    this.state.update((ids) => ids.filter((item) => item !== id));
    this.persist();
  }

  clear(): void {
    this.state.set([]);
    this.persist();
  }

  private restore(): number[] {
    try {
      const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
    } catch {
      return [];
    }
  }

  private persist(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
      }
    } catch {
    }
  }
}
