import { Component } from '@angular/core';

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-faq',
  template: `
    <h1 class="h2 mb-3">Поширені запитання</h1>
    <p class="text-body-secondary mb-4">Відповіді на головні питання про користування бібліотекою.</p>

    <div class="faq-list">
      @for (item of items; track item.question; let first = $first) {
        <details class="faq-item" [open]="first">
          <summary class="faq-question">
            <i class="bi bi-question-circle me-2 text-primary" aria-hidden="true"></i>{{ item.question }}
          </summary>
          <div class="faq-answer">{{ item.answer }}</div>
        </details>
      }
    </div>
  `,
})
export class FaqComponent {
  readonly items: FaqItem[] = [
    {
      question: 'Як взяти книгу?',
      answer: 'Знайдіть книгу в каталозі, позначте «Обрати книгу» і залиште заявку. Ми підготуємо видання у бібліотеці.',
    },
    {
      question: 'Скільки книг можна взяти одночасно?',
      answer: 'До 5 книг одночасно на термін до 30 днів.',
    },
    {
      question: 'Як обрати книгу для замовлення?',
      answer: 'Позначте книги прапорцями в каталозі — вони з’являться у розділі «Обрані книги» та у формі замовлення.',
    },
    {
      question: 'Як продовжити термін користування?',
      answer: 'Напишіть на електронну пошту slovo@example.ua або зателефонуйте за номером +38 044 123 45 67.',
    },
  ];
}
