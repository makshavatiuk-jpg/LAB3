import { TestBed } from '@angular/core/testing';

import { Book } from '../models/book.model';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;

  const book = { id: 42 } as Book;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(FavoritesService);
  });

  it('should toggle a book and update the count signal', () => {
    expect(service.count()).toBe(0);

    service.toggle(book);
    expect(service.isSelected(42)).toBe(true);
    expect(service.count()).toBe(1);

    service.toggle(book);
    expect(service.isSelected(42)).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('should remove and clear selected books', () => {
    service.toggle(book);
    service.remove(42);
    expect(service.count()).toBe(0);

    service.toggle(book);
    service.clear();
    expect(service.count()).toBe(0);
  });
});
