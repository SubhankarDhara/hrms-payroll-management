import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import {
  AreaTrendChartComponent,
  ChartPoint,
  DonutChartComponent,
  DonutSlice,
} from '../../shared/components/charts.component';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-ess-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    DashboardStatCardComponent,
    WorkspaceNoticeComponent,
    InrCurrencyPipe,
    AreaTrendChartComponent,
    DonutChartComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Welcome back, {{ authService.user()?.fullName ?? 'Team Member' }}! 👋</h1>
        <p>Manage your daily check-in, leave balances, holidays, and monthly payslips.</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn-primary" (click)="checkInOut()">Web Check-In / Out</button>
        <a routerLink="/employee/leave" class="btn-secondary">Apply Leave</a>
      </div>
    </div>

    <app-workspace-notice />

    <div class="kpi-grid">
      <app-dashboard-stat-card label="Available Leave Days" [value]="totalLeaveAvailable()" hint="▲ Across 6 policies" accent="emerald" />
      <app-dashboard-stat-card label="Latest Net Salary" [value]="latestNetPay() | inr" hint="Credited Nov 30, 2026" accent="indigo" />
      <app-dashboard-stat-card label="Upcoming Holidays" [value]="store.holidays().length" hint="Next: Christmas Dec 25" accent="blue" />
      <app-dashboard-stat-card label="Assigned Assets" [value]="1" hint="MacBook Pro 14&quot;" accent="amber" />
    </div>

    <div class="grid-2 mb">
      <app-area-trend-chart title="Weekly Logged Hours" [data]="hoursTrend" />
      <app-donut-chart
        title="Available Leave Quota Mix"
        [centerLabel]="totalLeaveAvailable() + ' Days'"
        [slices]="leaveSlices()"
      />
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 class="card-title">My Leave Balances</h3>
        <div class="list">
          @for (b of store.leaveBalances(); track b.leaveTypeCode) {
            <div class="row">
              <span>{{ b.leaveTypeName }} ({{ b.leaveTypeCode }})</span>
              <strong>{{ b.available }} / {{ b.allocated }} days</strong>
            </div>
          }
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">Company Holidays</h3>
        <div class="list">
          @for (h of store.holidays().slice(0, 6); track h.id) {
            <div class="row">
              <span>{{ h.name }}</span>
              <strong>{{ h.date }}</strong>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .mb { margin-bottom: 0.9rem; }
      .list { display: grid; gap: 0.48rem; font-size: 0.78rem; }
      .row { display: flex; justify-content: space-between; padding-bottom: 0.38rem; border-bottom: 1px solid #f3f4f6; }
    `,
  ],
})
export class EssDashboardPage {
  readonly authService = inject(AuthService);
  readonly store = inject(HrWorkspaceStore);
  private readonly toast = inject(ToastService);

  readonly totalLeaveAvailable = computed(() =>
    this.store.leaveBalances().reduce((s, b) => s + b.available, 0),
  );

  readonly latestNetPay = computed(
    () => this.store.payrollRuns()[0]?.lines[0]?.netSalary ?? 0,
  );

  readonly hoursTrend: ChartPoint[] = [
    { label: 'Mon', value: 8.6 },
    { label: 'Tue', value: 9.1 },
    { label: 'Wed', value: 8.4 },
    { label: 'Thu', value: 8.9 },
    { label: 'Fri', value: 8.5 },
  ];

  readonly leaveSlices = computed<DonutSlice[]>(() => {
    const palette = ['#14a38b', '#0284c7', '#f97316', '#4f46e5', '#8b5cf6', '#ec4899'];
    return this.store.leaveBalances().map((b, i) => ({
      label: b.leaveTypeName,
      value: Math.max(1, b.available),
      color: palette[i % palette.length],
    }));
  });

  checkInOut(): void {
    const name = this.authService.user()?.fullName ?? 'Employee';
    const msg = this.store.toggleCheckIn('EMP-0101', name, 'Engineering');
    this.toast.success('Attendance updated', msg);
  }
}
