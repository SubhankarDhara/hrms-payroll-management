import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-form-modal',
  standalone: true,
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="closed.emit()">
        <div class="modal-card" [class.modal-lg]="wide()" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <h3>{{ title() }}</h3>
              @if (subtitle()) {
                <p>{{ subtitle() }}</p>
              }
            </div>
            <button type="button" class="btn-secondary btn-icon" aria-label="Close modal" (click)="closed.emit()">
              ×
            </button>
          </div>
          <div class="modal-body">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(17, 24, 39, 0.55);
        backdrop-filter: blur(5px);
        display: grid;
        place-items: center;
        z-index: 1250;
        padding: 1rem;
        animation: hrmsFadeSlide 0.18s ease both;
      }
      .modal-card {
        width: 100%;
        max-width: 560px;
        max-height: calc(100vh - 2rem);
        overflow-y: auto;
        background: #ffffff;
        border-radius: 14px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 24px 60px rgba(17, 24, 39, 0.28);
        animation: hrmsPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .modal-card.modal-lg {
        max-width: 760px;
      }
      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: start;
        gap: 0.75rem;
        padding: 0.95rem 1.15rem;
        border-bottom: 1px solid #e5e7eb;
        background: linear-gradient(135deg, var(--brand-soft) 0%, #f8fafc 100%);
      }
      .modal-header h3 {
        margin: 0;
        font-size: 0.98rem;
        font-weight: 700;
        color: #111827;
      }
      .modal-header p {
        margin: 0.18rem 0 0;
        font-size: 0.76rem;
        color: #6b7280;
      }
      .modal-body {
        padding: 1.1rem 1.15rem;
      }
    `,
  ],
})
export class FormModalComponent {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly wide = input<boolean>(false);
  readonly closed = output<void>();
}
