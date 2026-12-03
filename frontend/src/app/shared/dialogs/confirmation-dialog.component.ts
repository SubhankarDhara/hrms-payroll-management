import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div class="dialog-backdrop" (click)="cancelled.emit()">
        <div class="dialog-card" (click)="$event.stopPropagation()">
          <h3>{{ title() }}</h3>
          <p>{{ message() }}</p>
          <div class="dialog-actions">
            <button type="button" class="btn-secondary" (click)="cancelled.emit()">
              {{ cancelLabel() }}
            </button>
            <button
              type="button"
              [class]="danger() ? 'btn-danger' : 'btn-primary'"
              (click)="confirmed.emit()"
            >
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .dialog-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.5);
        backdrop-filter: blur(4px);
        display: grid;
        place-items: center;
        z-index: 1200;
        padding: 1rem;
        animation: hrmsFadeSlide 0.18s ease both;
      }
      .dialog-card {
        width: 100%;
        max-width: 440px;
        background: #ffffff;
        border-radius: 14px;
        padding: 1.4rem;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
        animation: hrmsPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      h3 {
        margin: 0 0 0.5rem;
        font-size: 1.1rem;
        color: #0f172a;
      }
      p {
        margin: 0 0 1.25rem;
        color: #475569;
        font-size: 0.92rem;
        line-height: 1.5;
      }
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.6rem;
      }
    `,
  ],
})
export class ConfirmationDialogComponent {
  readonly open = input.required<boolean>();
  readonly title = input<string>('Confirm action');
  readonly message = input<string>('Are you sure you want to proceed?');
  readonly confirmLabel = input<string>('Confirm');
  readonly cancelLabel = input<string>('Cancel');
  readonly danger = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
