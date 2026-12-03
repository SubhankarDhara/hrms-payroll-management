import { Component, computed, inject } from '@angular/core';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [
    DashboardStatCardComponent,
    ExportMenuComponent,
    WorkspaceNoticeComponent,
    InrCurrencyPipe,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>HR & Payroll Analytics Reports</h1>
        <p>Headcount, department breakdown, attendance, payroll cost, and expense reports.</p>
      </div>
      <app-export-menu filename="hrms-headcount-report" [rows]="store.employees()" />
    </div>

    <app-workspace-notice />

    <div class="kpi-grid">
      <app-dashboard-stat-card label="Active Headcount" [value]="store.totalActiveHeadcount()" accent="blue" />
      <app-dashboard-stat-card label="Annualized CTC Cost" [value]="totalAnnualCtc() | inr" accent="indigo" />
      <app-dashboard-stat-card label="Latest Monthly Gross" [value]="latestGross() | inr" accent="emerald" />
      <app-dashboard-stat-card label="Active Exit Cases" [value]="store.separations().length" accent="rose" />
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 class="card-title">Department Headcount Breakdown</h3>
        <div class="bars">
          @for (dept of departmentStats(); track dept.name) {
            <div class="bar-row">
              <div class="bar-label">
                <span>{{ dept.name }}</span>
                <strong>{{ dept.count }}</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" [style.width.%]="dept.pct"></div>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">Available Standard Exports</h3>
        <ul class="report-list">
          <li><span>Employee Directory & Statutory IDs</span><app-export-menu filename="employees" [rows]="store.employees()" /></li>
          <li><span>Attendance & Overtime Register</span><app-export-menu filename="attendance" [rows]="store.attendanceRecords()" /></li>
          <li><span>Expense & Reimbursement Ledger</span><app-export-menu filename="expenses" [rows]="store.expenseClaims()" /></li>
        </ul>
      </div>
    </div>
  `,
  styles: [
    `
      .bars {
        display: grid;
        gap: 0.85rem;
      }
      .bar-label {
        display: flex;
        justify-content: space-between;
        font-size: 0.85rem;
        margin-bottom: 0.25rem;
      }
      .bar-track {
        height: 10px;
        background: #e2e8f0;
        border-radius: 999px;
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        background: linear-gradient(90deg, #2563eb, #4f46e5);
      }
      .report-list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 0.85rem;
      }
      .report-list li {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding-bottom: 0.65rem;
        border-bottom: 1px solid #f1f5f9;
        font-size: 0.88rem;
      }
    `,
  ],
})
export class ReportsPage {
  readonly store = inject(HrWorkspaceStore);

  readonly totalAnnualCtc = computed(() =>
    this.store.employees().reduce((sum, e) => sum + e.ctcAnnual, 0),
  );

  readonly latestGross = computed(() => this.store.payrollRuns()[0]?.totalGross ?? 0);

  readonly departmentStats = computed(() => {
    const depts = this.store.departments();
    const max = Math.max(1, ...depts.map((d) => d.headcount));
    return depts.map((d) => ({
      name: d.name,
      count: d.headcount,
      pct: Math.round((d.headcount / max) * 100),
    }));
  });
}
