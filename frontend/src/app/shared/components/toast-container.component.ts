import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type">
          <div class="toast-icon">
            @switch (toast.type) {
              @case ('success') { ✓ }
              @case ('error') { ! }
              @case ('warning') { ⚠ }
              @default { i }
            }
          </div>
          <div class="toast-content">
            <strong>{{ toast.title }}</strong>
            @if (toast.detail) {
              <p>{{ toast.detail }}</p>
            }
          </div>
          <button
            type="button"
            class="toast-close"
            aria-label="Dismiss notification"
            (click)="toastService.dismiss(toast.id)"
          >
            ×
          </button>
          <div class="toast-progress"></div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        top: 0.9rem;
        right: 0.9rem;
        z-index: 1600;
        display: grid;
        gap: 0.6rem;
        max-width: 390px;
        width: calc(100vw - 1.8rem);
      }
      .toast {
        position: relative;
        overflow: hidden;
        display: grid;
        grid-template-columns: 32px 1fr 34px;
        align-items: center;
        gap: 0.65rem;
        padding: 0.75rem 0.75rem 0.85rem;
        border-radius: 12px;
        background: #111827;
        color: #f9fafb;
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 18px 40px rgba(15, 23, 42, 0.28);
        animation: hrmsSlideToast 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .toast-icon {
        width: 32px;
        height: 32px;
        border-radius: 9px;
        display: grid;
        place-items: center;
        font-weight: 800;
        font-size: 0.85rem;
        background: #4f46e5;
        color: #ffffff;
      }
      .toast-success .toast-icon { background: #10b981; }
      .toast-error .toast-icon { background: #e11d48; }
      .toast-warning .toast-icon { background: #f59e0b; color: #111827; }
      .toast-content strong {
        display: block;
        font-size: 0.82rem;
        color: #ffffff;
      }
      .toast-content p {
        margin: 0.15rem 0 0;
        font-size: 0.75rem;
        color: #d1d5db;
        line-height: 1.35;
      }
      .toast-close {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: none;
        background: rgba(255, 255, 255, 0.08);
        font-size: 1.05rem;
        line-height: 1;
        color: #d1d5db;
        cursor: pointer;
        transition: background-color 0.15s ease, color 0.15s ease;
      }
      .toast-close:hover {
        background: rgba(255, 255, 255, 0.18);
        color: #ffffff;
      }
      .toast-progress {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 3px;
        transform-origin: left;
        background: linear-gradient(90deg, #6366f1, #0ea5e9);
        animation: hrmsToastProgress 4.5s linear forwards;
      }
      .toast-success .toast-progress { background: linear-gradient(90deg, #10b981, #34d399); }
      .toast-error .toast-progress { background: linear-gradient(90deg, #e11d48, #fb7185); animation-duration: 6.5s; }
      .toast-warning .toast-progress { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
    `,
  ],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
