import { Component, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-approval-dialog',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    @if (open()) {
      <div class="dialog-backdrop" (click)="cancelled.emit()">
        <div class="dialog-card" (click)="$event.stopPropagation()">
          <h3>{{ title() }}</h3>
          <p class="subtitle">{{ subtitle() }}</p>
          <label class="field-label">Remarks / Audit Note</label>
          <textarea
            rows="3"
            class="field-textarea"
            [formControl]="remarksControl"
            placeholder="Optional approval or rejection reason..."
          ></textarea>
          <div class="dialog-actions">
            <button type="button" class="btn-secondary" (click)="cancelled.emit()">Cancel</button>
            <button type="button" class="btn-danger" (click)="onReject()">Reject</button>
            <button type="button" class="btn-primary" (click)="onApprove()">Approve</button>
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
        max-width: 460px;
        background: #ffffff;
        border-radius: 14px;
        padding: 1.4rem;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
        animation: hrmsPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      h3 {
        margin: 0 0 0.25rem;
        font-size: 1.1rem;
      }
      .subtitle {
        margin: 0 0 1rem;
        color: #475569;
        font-size: 0.88rem;
      }
      .field-label {
        display: block;
        font-size: 0.8rem;
        font-weight: 600;
        margin-bottom: 0.35rem;
        color: #334155;
      }
      .field-textarea {
        width: 100%;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 0.55rem 0.7rem;
        font-family: inherit;
        margin-bottom: 1.1rem;
      }
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.6rem;
      }
    `,
  ],
})
export class ApprovalDialogComponent {
  readonly open = input.required<boolean>();
  readonly title = input<string>('Review Approval Request');
  readonly subtitle = input<string>('');
  readonly approved = output<string>();
  readonly rejected = output<string>();
  readonly cancelled = output<void>();

  readonly remarksControl = new FormControl('', { nonNullable: true });

  onApprove(): void {
    this.approved.emit(this.remarksControl.value);
    this.remarksControl.reset('');
  }

  onReject(): void {
    this.rejected.emit(this.remarksControl.value);
    this.remarksControl.reset('');
  }
}
