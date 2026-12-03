import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="toneClass()">{{ displayLabel() }}</span>`,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.22rem 0.62rem;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 600;
        letter-spacing: 0.02em;
        white-space: nowrap;
      }
      .tone-success {
        background: #e6f6ec;
        color: #137333;
      }
      .tone-warning {
        background: #fef3c7;
        color: #92400e;
      }
      .tone-danger {
        background: #fee2e2;
        color: #b91c1c;
      }
      .tone-info {
        background: #e0f2fe;
        color: #0369a1;
      }
      .tone-neutral {
        background: #f1f5f9;
        color: #475569;
      }
    `,
  ],
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();

  readonly displayLabel = computed(() => this.status().replace(/_/g, ' '));

  readonly toneClass = computed(() => {
    const val = this.status().toUpperCase();
    if (
      [
        'ACTIVE',
        'CONFIRMED',
        'APPROVED',
        'FINALIZED',
        'PAID',
        'VERIFIED',
        'COMPLETED',
        'JOINED',
        'PRESENT',
        'OPEN',
        'EXCELLENT',
        'AVAILABLE',
      ].includes(val)
    ) {
      return 'tone-success';
    }
    if (
      [
        'TRIAL',
        'PENDING',
        'PENDING_APPROVAL',
        'PROBATION',
        'IN_PROGRESS',
        'SUBMITTED',
        'CALCULATED',
        'VALIDATED',
        'NOTICE_PERIOD',
        'CLEARANCE',
        'HALF_DAY',
        'SCREENING',
        'INTERVIEW',
        'TECHNICAL_ROUND',
        'HR_ROUND',
        'OFFER_RELEASED',
        'MANAGER_APPROVED',
        'FINANCE_APPROVED',
        'AT_RISK',
        'INVITED',
      ].includes(val)
    ) {
      return 'tone-warning';
    }
    if (['SUSPENDED', 'CANCELLED', 'REJECTED', 'TERMINATED', 'ABSENT', 'LOCKED', 'DAMAGED'].includes(val)) {
      return 'tone-danger';
    }
    if (['WORK_FROM_HOME', 'ON_DUTY', 'SELECTED', 'ON_TRACK', 'ASSIGNED', 'ONGOING', 'REVIEWED'].includes(val)) {
      return 'tone-info';
    }
    return 'tone-neutral';
  });
}
