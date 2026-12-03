import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    @if (totalPages() > 1) {
      <div class="pagination-bar">
        <span class="pagination-info">
          Page {{ page() + 1 }} of {{ totalPages() }} ({{ totalElements() }} records)
        </span>
        <div class="pagination-actions">
          <button
            type="button"
            class="btn-page"
            [disabled]="page() <= 0"
            (click)="pageChange.emit(page() - 1)"
          >
            Previous
          </button>
          <button
            type="button"
            class="btn-page"
            [disabled]="isLast()"
            (click)="pageChange.emit(page() + 1)"
          >
            Next
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .pagination-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 0.9rem;
        border-top: 1px solid #e2e8f0;
        font-size: 0.85rem;
        color: #475569;
      }
      .pagination-actions {
        display: flex;
        gap: 0.5rem;
      }
      .btn-page {
        padding: 0.4rem 0.8rem;
        border-radius: 8px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
      }
      .btn-page:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ],
})
export class PaginationComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalElements = input.required<number>();
  readonly pageChange = output<number>();

  readonly isLast = computed(() => this.page() + 1 >= this.totalPages());
}
