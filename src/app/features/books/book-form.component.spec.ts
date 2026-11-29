import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BookFormComponent } from './book-form.component';

describe('BookFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookFormComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should be invalid until required fields are filled', async () => {
    const fixture = TestBed.createComponent(BookFormComponent);
    await fixture.whenStable();

    const component = fixture.componentInstance;
    expect(component.form.invalid).toBe(true);

    component.form.patchValue({
      title: 'Кобзар',
      author: 'Тарас Шевченко',
      category: 'Українська література',
      year: 1840,
      cover: 'https://example.com/cover.jpg',
      stock: 5,
    });

    expect(component.form.valid).toBe(true);
  });
});
