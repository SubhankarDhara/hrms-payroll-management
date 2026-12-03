import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { CurrentSubscriptionSummary } from '../../core/models/saas.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { SaasApiService } from '../../core/services/saas-api.service';
import {
  AreaTrendChartComponent,
  ChartPoint,
  ComboBarLineChartComponent,
  DonutChartComponent,
  DonutSlice,
  HorizontalBarChartComponent,
} from '../../shared/components/charts.component';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-company-dashboard-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DashboardStatCardComponent,
    StatusBadgeComponent,
    InrCurrencyPipe,
    AreaTrendChartComponent,
    DonutChartComponent,
    HorizontalBarChartComponent,
    ComboBarLineChartComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Welcome back, {{ authService.user()?.fullName ?? 'Admin' }}! 👋</h1>
        <p>Here's what's happening in {{ authService.user()?.tenantCode ?? 'your organization' }} today.</p>
      </div>
      <div class="page-actions">
        <select class="control-input period-select" [ngModel]="period()" (ngModelChange)="period.set($event)">
          <option value="MONTH">This Month</option>
          <option value="QUARTER">This Quarter</option>
          <option value="FY">FY 2026-27</option>
        </select>
        <a routerLink="/app/employees" class="btn-secondary">Directory</a>
        <a routerLink="/app/payroll/runs" class="btn-primary">Run Payroll</a>
      </div>
    </div>

    <div class="kpi-grid">
      <app-dashboard-stat-card
        label="Active Headcount"
        [value]="store.totalActiveHeadcount()"
        hint="▲ 8.3% vs last month"
        accent="emerald"
      />
      <app-dashboard-stat-card
        label="Attendance Today"
        [value]="presentTodayCount() + '/' + store.attendanceRecords().length"
        hint="▲ 92.4% on-time rate"
        accent="blue"
      />
      <app-dashboard-stat-card
        label="Monthly Net Payroll"
        [value]="latestPayrollNet() | inr"
        hint="▲ 4.1% vs Oct 2026"
        accent="indigo"
      />
      <app-dashboard-stat-card
        label="Pending Leaves"
        [value]="store.pendingLeaveCount()"
        hint="▼ Needs manager review"
        [trendDown]="store.pendingLeaveCount() > 0"
        accent="amber"
      />
      <app-dashboard-stat-card
        label="Pending Expenses"
        [value]="store.pendingExpenseCount()"
        hint="▲ 2 approved this week"
        accent="emerald"
      />
      <app-dashboard-stat-card
        label="Open Requisitions"
        [value]="openJobsCount()"
        hint="▲ 9 active candidates"
        accent="rose"
      />
    </div>

    <div class="charts-grid-3">
      <app-area-trend-chart
        title="Payroll Payout Trend (₹ Lakhs)"
        [data]="payrollTrend()"
      />

      <app-donut-chart
        title="Headcount by Department"
        [centerLabel]="store.totalActiveHeadcount() + ' Staff'"
        [slices]="departmentSlices()"
      />

      <app-horizontal-bar-chart
        title="Top 5 Departments by Annual CTC (₹ L)"
        [data]="topDeptCtc()"
        unitSuffix="L"
      />

      <app-donut-chart
        title="Attendance Status Breakdown"
        [centerLabel]="store.attendanceRecords().length + ' Logs'"
        [slices]="attendanceSlices()"
      />

      <app-combo-bar-line-chart
        title="Hiring Pipeline vs Onboarding"
        barLabel="Applicants"
        lineLabel="Joined"
        [data]="hiringComboData()"
      />

      <app-donut-chart
        title="Payroll Cost &amp; Deductions Mix"
        [centerLabel]="latestGrossLakhs()"
        [slices]="payrollMixSlices()"
      />
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <h3 class="card-title">Subscription &amp; Entitlement</h3>
          @if (subscription()) {
            <app-status-badge [status]="subscription()!.status" />
          }
        </div>
        @if (subscription(); as sub) {
          <div class="kv-list">
            <div><span>Plan</span><strong>{{ sub.planName }} ({{ sub.planCode }})</strong></div>
            <div><span>Billing Cycle</span><strong>{{ sub.billingCycle }}</strong></div>
            <div><span>Employee Limit</span><strong>{{ sub.employeeLimit ?? 'Unlimited' }}</strong></div>
            <div><span>Valid Until</span><strong>{{ sub.endDate }}</strong></div>
          </div>
        } @else {
          <div class="kv-list">
            <div><span>Workspace Mode</span><strong>Multi-Tenant HRMS &amp; Payroll</strong></div>
            <div><span>Active Companies</span><strong>{{ store.companies().length }}</strong></div>
            <div><span>Active Branches</span><strong>{{ store.branches().length }}</strong></div>
            <div><span>Active Assets Assigned</span><strong>{{ assignedAssetsCount() }}</strong></div>
          </div>
        }
        <div class="card-foot">
          <a routerLink="/app/subscriptions" class="btn-secondary btn-sm">View Plans &amp; Billing</a>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h3 class="card-title">Upcoming Holidays</h3>
          <a routerLink="/app/organization" class="btn-secondary btn-sm">Calendar</a>
        </div>
        <div class="list-stack">
          @for (h of store.holidays().slice(0, 4); track h.id) {
            <div class="list-row">
              <div>
                <strong>{{ h.name }}</strong>
                <div class="muted">{{ h.branch }} · {{ h.type }}</div>
              </div>
              <span class="date-pill">{{ h.date }}</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .period-select { width: auto; min-width: 132px; }
      .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; }
      .card-head .card-title { margin: 0; }
      .kv-list { display: grid; gap: 0.45rem; font-size: 0.78rem; }
      .kv-list > div { display: flex; justify-content: space-between; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.35rem; }
      .kv-list span { color: #6b7280; }
      .card-foot { margin-top: 0.75rem; }
      .list-stack { display: grid; gap: 0.5rem; }
      .list-row { display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.42rem; border-bottom: 1px solid #f3f4f6; font-size: 0.78rem; }
      .muted { font-size: 0.72rem; color: #6b7280; }
      .date-pill { font-size: 0.7rem; font-weight: 600; background: #f0fdfa; color: #0f766e; padding: 0.18rem 0.55rem; border-radius: 999px; }
    `,
  ],
})
export class CompanyDashboardPage implements OnInit {
  readonly authService = inject(AuthService);
  readonly store = inject(HrWorkspaceStore);
  private readonly saasApi = inject(SaasApiService);

  readonly period = signal<'MONTH' | 'QUARTER' | 'FY'>('MONTH');
  readonly subscription = signal<CurrentSubscriptionSummary | null>(null);

  readonly latestPayrollNet = computed(() => this.store.payrollRuns()[0]?.totalNet ?? 0);
  readonly latestGrossLakhs = computed(() => {
    const gross = this.store.payrollRuns()[0]?.totalGross ?? 0;
    return `₹${(gross / 100000).toFixed(1)} L`;
  });
  readonly openJobsCount = computed(() => this.store.jobs().filter((j) => j.status === 'OPEN').length);
  readonly presentTodayCount = computed(
    () => this.store.attendanceRecords().filter((a) => a.status === 'PRESENT' || a.status === 'WORK_FROM_HOME').length,
  );
  readonly assignedAssetsCount = computed(
    () => this.store.assets().filter((a) => a.status === 'ASSIGNED').length,
  );

  readonly payrollTrend = computed<ChartPoint[]>(() => {
    const latestL = Math.round((this.latestPayrollNet() / 100000) * 10) / 10 || 12.8;
    const scale = this.period() === 'FY' ? 1.15 : this.period() === 'QUARTER' ? 1.05 : 1;
    return [
      { label: 'Jul', value: Math.round(9.4 * scale * 10) / 10 },
      { label: 'Aug', value: Math.round(10.2 * scale * 10) / 10 },
      { label: 'Sep', value: Math.round(11.1 * scale * 10) / 10 },
      { label: 'Oct', value: Math.round(10.8 * scale * 10) / 10 },
      { label: 'Nov', value: Math.round(latestL * scale * 10) / 10 },
      { label: 'Dec', value: Math.round((latestL + 0.9) * scale * 10) / 10 },
    ];
  });

  readonly departmentSlices = computed<DonutSlice[]>(() => {
    const palette = ['#14a38b', '#0284c7', '#f97316', '#4f46e5', '#8b5cf6'];
    return this.store.departments().slice(0, 5).map((d, idx) => ({
      label: d.name,
      value: d.headcount,
      color: palette[idx % palette.length],
    }));
  });

  readonly topDeptCtc = computed<ChartPoint[]>(() => {
    const map = new Map<string, number>();
    for (const emp of this.store.employees()) {
      map.set(emp.department, (map.get(emp.department) ?? 0) + emp.ctcAnnual / 100000);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, val]) => ({ label, value: Math.round(val * 10) / 10 }));
  });

  readonly attendanceSlices = computed<DonutSlice[]>(() => {
    const list = this.store.attendanceRecords();
    const count = (status: string) => list.filter((a) => a.status === status).length;
    return [
      { label: 'Present', value: Math.max(1, count('PRESENT')), color: '#14a38b' },
      { label: 'Work From Home', value: Math.max(1, count('WORK_FROM_HOME')), color: '#0284c7' },
      { label: 'On Duty / Leave', value: Math.max(1, count('ON_DUTY') + count('PAID_LEAVE')), color: '#f97316' },
      { label: 'Half Day / Absent', value: Math.max(1, count('HALF_DAY') + count('ABSENT')), color: '#8b5cf6' },
    ];
  });

  readonly hiringComboData = computed<ChartPoint[]>(() => [
    { label: 'Jul', value: 18, secondary: 4 },
    { label: 'Aug', value: 24, secondary: 6 },
    { label: 'Sep', value: 31, secondary: 8 },
    { label: 'Oct', value: 22, secondary: 5 },
    { label: 'Nov', value: 29, secondary: 7 },
    { label: 'Dec', value: this.store.candidates().length * 3, secondary: this.store.onboardingTasks().length },
  ]);

  readonly payrollMixSlices = computed<DonutSlice[]>(() => {
    const run = this.store.payrollRuns()[0];
    if (!run) {
      return [
        { label: 'Basic Salary', value: 50, color: '#14a38b' },
        { label: 'HRA', value: 20, color: '#0284c7' },
        { label: 'Allowances', value: 20, color: '#f97316' },
        { label: 'Statutory (PF/PT/TDS)', value: 10, color: '#8b5cf6' },
      ];
    }
    const basic = run.lines.reduce((s, l) => s + l.basic, 0);
    const hra = run.lines.reduce((s, l) => s + l.hra, 0);
    const allow = run.lines.reduce((s, l) => s + l.allowances, 0);
    return [
      { label: 'Basic Salary', value: basic, color: '#14a38b' },
      { label: 'HRA', value: hra, color: '#0284c7' },
      { label: 'Allowances', value: allow, color: '#f97316' },
      { label: 'Statutory Deductions', value: run.totalDeductions, color: '#ec4899' },
    ];
  });

  ngOnInit(): void {
    this.saasApi.getCurrentSubscription().subscribe({
      next: (sub) => this.subscription.set(sub),
      error: () => {
        // Fallback summary shown when offline
      },
    });
  }
}
