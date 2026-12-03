import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrentSubscriptionSummary, PlanSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-subscriptions-page',
  standalone: true,
  imports: [StatusBadgeComponent, InrCurrencyPipe],
  template: `
    <div class="page-header">
      <div>
        <h1>Subscription & Plan Entitlements</h1>
        <p>Current workspace subscription status and available SaaS tiers.</p>
      </div>
    </div>

    @if (current(); as sub) {
      <div class="card mb">
        <div class="sub-head">
          <div>
            <h3>Current Plan: {{ sub.planName }} ({{ sub.planCode }})</h3>
            <p class="muted">
              Billing: {{ sub.billingCycle }} · Period: {{ sub.startDate }} to {{ sub.endDate }} ·
              Employee Limit: {{ sub.employeeLimit ?? 'Unlimited' }}
            </p>
          </div>
          <app-status-badge [status]="sub.status" />
        </div>
      </div>
    }

    <div class="plans-grid">
      @for (plan of plans(); track plan.code) {
        <div class="card">
          <div class="sub-head">
            <strong>{{ plan.name }}</strong>
            <span class="pill">{{ plan.trialDays }}d Trial</span>
          </div>
          <p class="muted">{{ plan.description }}</p>
          <div class="price">
            {{ plan.custom ? 'Custom' : (plan.monthlyPrice | inr) + '/mo' }}
          </div>
          <small>Limit: {{ plan.employeeLimit ?? 'Unlimited' }} employees</small>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .mb {
        margin-bottom: 1rem;
      }
      .sub-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
      }
      .sub-head h3 {
        margin: 0 0 0.25rem;
      }
      .muted {
        color: #64748b;
        font-size: 0.85rem;
        margin: 0.25rem 0;
      }
      .plans-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
      }
      .pill {
        background: #eef2ff;
        color: #3730a3;
        padding: 0.15rem 0.5rem;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 600;
      }
      .price {
        font-size: 1.3rem;
        font-weight: 800;
        margin: 0.6rem 0 0.3rem;
      }
    `,
  ],
})
export class SubscriptionsPage implements OnInit {
  private readonly saasApi = inject(SaasApiService);

  readonly current = signal<CurrentSubscriptionSummary | null>(null);
  readonly plans = signal<PlanSummary[]>([]);

  ngOnInit(): void {
    this.saasApi.getCurrentSubscription().subscribe({
      next: (sub) => this.current.set(sub),
    });
    this.saasApi.getPlans().subscribe({
      next: (list) => this.plans.set(list),
    });
  }
}
