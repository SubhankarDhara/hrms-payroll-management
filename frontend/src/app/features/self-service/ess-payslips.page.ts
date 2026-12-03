import { Component, computed, inject } from '@angular/core';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-ess-payslips-page',
  standalone: true,
  imports: [
    ExportMenuComponent,
    StatusBadgeComponent,
    WorkspaceNoticeComponent,
    InrCurrencyPipe,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>My Payslips & Tax Summary</h1>
        <p>Monthly earnings, statutory deductions (PF / PT / TDS), and printable payslips.</p>
      </div>
      @if (latestLine(); as line) {
        <app-export-menu filename="my-payslip" [rows]="[line]" />
      }
    </div>

    <app-workspace-notice />

    @if (latestRun(); as run) {
      @if (latestLine(); as slip) {
        <div class="card payslip-card">
          <div class="slip-head">
            <div>
              <h2>Payslip — {{ run.periodLabel }}</h2>
              <p class="muted">{{ slip.employeeName }} ({{ slip.employeeCode }}) · {{ slip.department }}</p>
            </div>
            <app-status-badge [status]="run.status" />
          </div>

          <div class="grid-2">
            <div>
              <h4>Earnings</h4>
              <div class="line-item"><span>Basic Salary</span><strong>{{ slip.basic | inr }}</strong></div>
              <div class="line-item"><span>House Rent Allowance (HRA)</span><strong>{{ slip.hra | inr }}</strong></div>
              <div class="line-item"><span>Special & Conveyance Allowances</span><strong>{{ slip.allowances | inr }}</strong></div>
              <div class="line-item total"><span>Gross Earnings</span><strong>{{ slip.grossSalary | inr }}</strong></div>
            </div>

            <div>
              <h4>Deductions</h4>
              <div class="line-item"><span>Provident Fund (EPF)</span><strong>{{ slip.pfEmployee | inr }}</strong></div>
              <div class="line-item"><span>Professional Tax (PT)</span><strong>{{ slip.professionalTax | inr }}</strong></div>
              <div class="line-item"><span>Income Tax (TDS)</span><strong>{{ slip.tds | inr }}</strong></div>
              <div class="line-item total"><span>Total Deductions</span><strong>{{ slip.totalDeductions | inr }}</strong></div>
            </div>
          </div>

          <div class="net-banner">
            <span>Net Credited Salary (Pay Date: {{ run.payDate }})</span>
            <strong>{{ slip.netSalary | inr }}</strong>
          </div>
        </div>
      }
    }
  `,
  styles: [
    `
      .payslip-card {
        display: grid;
        gap: 1.25rem;
      }
      .slip-head {
        display: flex;
        justify-content: space-between;
        align-items: start;
        border-bottom: 1px solid #e2e8f0;
        padding-bottom: 0.9rem;
      }
      .slip-head h2 {
        margin: 0;
        font-size: 1.2rem;
      }
      .muted {
        margin: 0.25rem 0 0;
        color: #64748b;
        font-size: 0.85rem;
      }
      h4 {
        margin: 0 0 0.6rem;
        font-size: 0.85rem;
        text-transform: uppercase;
        color: #475569;
      }
      .line-item {
        display: flex;
        justify-content: space-between;
        padding: 0.45rem 0;
        border-bottom: 1px solid #f1f5f9;
        font-size: 0.88rem;
      }
      .line-item.total {
        border-top: 1px solid #cbd5e1;
        border-bottom: none;
        margin-top: 0.35rem;
        padding-top: 0.6rem;
        font-size: 0.94rem;
      }
      .net-banner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.2rem;
        border-radius: 12px;
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: #065f46;
      }
      .net-banner strong {
        font-size: 1.35rem;
      }
    `,
  ],
})
export class EssPayslipsPage {
  private readonly store = inject(HrWorkspaceStore);

  readonly latestRun = computed(() => this.store.payrollRuns()[0] ?? null);
  readonly latestLine = computed(() => this.latestRun()?.lines[0] ?? null);
}
