import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

export type ActionIconName =
  | 'view'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'reject'
  | 'advance'
  | 'pay'
  | 'assign'
  | 'return'
  | 'review'
  | 'activate';

export type ActionIconTone = 'neutral' | 'edit' | 'danger' | 'success' | 'primary' | 'warning';

@Component({
  selector: 'app-action-icon',
  standalone: true,
  imports: [RouterLink, NgTemplateOutlet],
  template: `
    @if (link()) {
      <a
        [routerLink]="link()"
        class="icon-btn"
        [class]="'tone-' + tone()"
        [title]="label()"
        [attr.aria-label]="label()"
      >
        <ng-container [ngTemplateOutlet]="svgIcon" />
      </a>
    } @else {
      <button
        type="button"
        class="icon-btn"
        [class]="'tone-' + tone()"
        [disabled]="disabled()"
        [title]="label()"
        [attr.aria-label]="label()"
        (click)="pressed.emit()"
      >
        <ng-container [ngTemplateOutlet]="svgIcon" />
      </button>
    }

    <ng-template #svgIcon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        @switch (icon()) {
          @case ('view') {
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          }
          @case ('edit') {
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
          }
          @case ('delete') {
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          }
          @case ('approve') {
            <path d="M20 6 9 17l-5-5" />
          }
          @case ('activate') {
            <path d="M12 2v10" />
            <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
          }
          @case ('reject') {
            <circle cx="12" cy="12" r="9" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
          }
          @case ('advance') {
            <path d="M5 12h14" />
            <path d="m13 5 7 7-7 7" />
          }
          @case ('pay') {
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M2 10h20" />
          }
          @case ('assign') {
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M19 8v6" />
            <path d="M22 11h-6" />
          }
          @case ('return') {
            <path d="M3 7v6h6" />
            <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
          }
          @case ('review') {
            <rect x="8" y="2" width="8" height="4" rx="1" />
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <path d="m9 14 2 2 4-4" />
          }
        }
      </svg>
    </ng-template>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }
      .icon-btn {
        width: 34px;
        height: 34px;
        min-width: 34px;
        min-height: 34px;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        background: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
        transition: transform 0.14s ease, box-shadow 0.16s ease, background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }
      .icon-btn svg {
        width: 16px;
        height: 16px;
      }
      .icon-btn:hover:not(:disabled) {
        transform: translateY(-1px);
      }
      .icon-btn:active:not(:disabled) {
        transform: scale(0.95);
      }
      .icon-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .tone-neutral {
        color: #4b5563;
        background: #f9fafb;
      }
      .tone-neutral:hover:not(:disabled) {
        color: #111827;
        border-color: #9ca3af;
        box-shadow: 0 4px 10px rgba(17, 24, 39, 0.08);
      }
      .tone-edit {
        color: #0284c7;
        background: #f0f9ff;
        border-color: #bae6fd;
      }
      .tone-edit:hover:not(:disabled) {
        background: #0284c7;
        color: #ffffff;
        border-color: #0284c7;
        box-shadow: 0 4px 12px rgba(2, 132, 199, 0.28);
      }
      .tone-danger {
        color: #e11d48;
        background: #fff1f2;
        border-color: #fecdd3;
      }
      .tone-danger:hover:not(:disabled) {
        background: #e11d48;
        color: #ffffff;
        border-color: #e11d48;
        box-shadow: 0 4px 12px rgba(225, 29, 72, 0.28);
      }
      .tone-success {
        color: #059669;
        background: #ecfdf5;
        border-color: #a7f3d0;
      }
      .tone-success:hover:not(:disabled) {
        background: #059669;
        color: #ffffff;
        border-color: #059669;
        box-shadow: 0 4px 12px rgba(5, 150, 105, 0.28);
      }
      .tone-primary {
        color: var(--brand-primary-hover);
        background: var(--brand-soft);
        border-color: var(--brand-soft-border);
      }
      .tone-primary:hover:not(:disabled) {
        background: var(--brand-primary);
        color: #ffffff;
        border-color: var(--brand-primary);
        box-shadow: 0 4px 12px var(--brand-ring);
      }
      .tone-warning {
        color: #d97706;
        background: #fffbeb;
        border-color: #fde68a;
      }
      .tone-warning:hover:not(:disabled) {
        background: #d97706;
        color: #ffffff;
        border-color: #d97706;
        box-shadow: 0 4px 12px rgba(217, 119, 6, 0.28);
      }
    `,
  ],
})
export class ActionIconButtonComponent {
  readonly icon = input.required<ActionIconName>();
  readonly label = input.required<string>();
  readonly tone = input<ActionIconTone>('neutral');
  readonly disabled = input<boolean>(false);
  readonly link = input<string | unknown[] | null>(null);
  readonly pressed = output<void>();
}
