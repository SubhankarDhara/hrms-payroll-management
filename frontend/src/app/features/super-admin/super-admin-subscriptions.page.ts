import { Component, OnInit, inject, signal } from '@angular/core';
import { PlanSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import { ToastService, extractApiError } from '../../core/services/toast.service';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-super-admin-subscriptions-page',
  standalone: true,
  imports: [InrCurrencyPipe],
  template: `
    <div class="page-header">
      <div>
        <h1>SaaS Subscription Plans</h1>
        <p>Active commercial tiers configured in the platform database.</p>
      </div>
    </div>

    <div class="plans-grid">
      @for (plan of plans(); track plan.code) {
        <div class="card plan-card">
          <div class="plan-top">
            <span class="plan-code">{{ plan.code }}</span>
            <span class="trial-pill">{{ plan.trialDays }}d Trial</span>
          </div>
          <h2>{{ plan.name }}</h2>
          <p class="desc">{{ plan.description }}</p>

          <div class="price-block">
            @if (plan.custom) {
              <div class="price">Custom Pricing</div>
            } @else {
              <div class="price">{{ plan.monthlyPrice | inr }}<span>/month</span></div>
              <div class="annual">Annual: {{ plan.annualPrice | inr }}/year</div>
            }
          </div>

          <div class="limit-row">
            <span>Employee Limit:</span>
            <strong>{{ plan.employeeLimit ?? 'Unlimited' }}</strong>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .plans-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 1rem;
      }
      .plan-card {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }
      .plan-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .plan-code {
        font-size: 0.72rem;
        font-weight: 700;
        color: #1d4ed8;
        background: #eff6ff;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
      }
      .trial-pill {
        font-size: 0.72rem;
        color: #065f46;
        background: #d1fae5;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        font-weight: 600;
      }
      h2 {
        margin: 0.2rem 0 0;
        font-size: 1.2rem;
      }
      .desc {
        margin: 0;
        font-size: 0.85rem;
        color: #475569;
        flex: 1;
      }
      .price {
        font-size: 1.45rem;
        font-weight: 800;
        color: #0f172a;
      }
      .price span {
        font-size: 0.85rem;
        font-weight: 500;
        color: #64748b;
      }
      .annual {
        font-size: 0.8rem;
        color: #64748b;
      }
      .limit-row {
        padding-top: 0.65rem;
        border-top: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        font-size: 0.85rem;
      }
    `,
  ],
})
export class SuperAdminSubscriptionsPage implements OnInit {
  private readonly saasApi = inject(SaasApiService);
  private readonly toast = inject(ToastService);

  readonly plans = signal<PlanSummary[]>([]);

  ngOnInit(): void {
    this.saasApi.getPlans().subscribe({
      next: (list) => this.plans.set(list),
      error: (err) => this.toast.error('Failed to load plans', extractApiError(err).message),
    });
  }
}
