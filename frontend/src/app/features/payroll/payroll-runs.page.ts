import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PayrollEmployeeLine, PayrollRun } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-payroll-runs-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DashboardStatCardComponent,
    DynamicDataTableComponent,
    ExportMenuComponent,
    StatusBadgeComponent,
    WorkspaceNoticeComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    InrCurrencyPipe,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Monthly Payroll Processing</h1>
        <p>Calculate, validate, approve, and finalize monthly payroll with immutable historical runs.</p>
      </div>
      <div class="page-actions">
        @if (selectedRun(); as run) {
          <app-export-menu [filename]="'payroll-' + run.periodLabel" [rows]="run.lines" />
        }
        <button type="button" class="btn-primary" (click)="runModalOpen.set(true)">+ Calculate New Run</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="runs-strip">
      @for (run of store.payrollRuns(); track run.id) {
        <div
          class="card run-card"
          [class.selected]="selectedRun()?.id === run.id"
          (click)="selectedRunId.set(run.id)"
        >
          <div class="run-top">
            <strong>{{ run.periodLabel }}</strong>
            <app-status-badge [status]="run.status" />
          </div>
          <div class="run-meta">
            <span>{{ run.employeeCount }} employees · Pay Date: {{ run.payDate }}</span>
            <strong>Net: {{ run.totalNet | inr }}</strong>
          </div>
          @if (run.status !== 'FINALIZED') {
            <div class="run-actions" (click)="$event.stopPropagation()">
              @if (run.status === 'CALCULATED') {
                <app-action-icon icon="review" label="Validate Payroll Run" tone="primary" (pressed)="advance(run, 'VALIDATED')" />
              }
              @if (run.status === 'VALIDATED') {
                <app-action-icon icon="approve" label="Approve Payroll Run" tone="success" (pressed)="advance(run, 'APPROVED')" />
              }
              @if (run.status === 'APPROVED') {
                <app-action-icon icon="activate" label="Finalize Payroll Run" tone="success" (pressed)="advance(run, 'FINALIZED')" />
              }
              <app-action-icon icon="delete" label="Delete Draft Run" tone="danger" (pressed)="deleteTarget.set(run)" />
            </div>
          }
        </div>
      }
    </div>

    @if (selectedRun(); as run) {
      <div class="kpi-grid">
        <app-dashboard-stat-card label="Employees Paid" [value]="run.employeeCount" accent="indigo" />
        <app-dashboard-stat-card label="Total Gross" [value]="run.totalGross | inr" accent="blue" />
        <app-dashboard-stat-card label="Total Statutory Deductions" [value]="run.totalDeductions | inr" accent="amber" />
        <app-dashboard-stat-card label="Net Bank Payout" [value]="run.totalNet | inr" accent="emerald" />
      </div>

      <app-dynamic-data-table
        [title]="'Payroll Register — ' + run.periodLabel"
        [rows]="run.lines"
        [columns]="lineColumns"
      />
    }

    <app-form-modal [open]="runModalOpen()" title="Calculate Monthly Payroll Run" (closed)="runModalOpen.set(false)">
      <form [formGroup]="newRunForm" (ngSubmit)="createRun()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Payroll Period</label><input type="text" formControlName="periodLabel" /></div>
          <div class="form-field"><label>Pay Date</label><input type="date" formControlName="payDate" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="runModalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Calculate Payroll</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Draft Payroll Run?"
      [message]="deleteTarget() ? 'Discard payroll run for ' + deleteTarget()!.periodLabel + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .runs-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 0.85rem; margin-bottom: 1rem; }
      .run-card { cursor: pointer; border: 2px solid transparent; }
      .run-card.selected { border-color: #4f46e5; }
      .run-top { display: flex; justify-content: space-between; align-items: center; }
      .run-meta { margin-top: 0.45rem; display: flex; justify-content: space-between; font-size: 0.78rem; color: #4b5563; }
      .run-actions { margin-top: 0.65rem; display: flex; gap: 0.4rem; }
      .modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }
    `,
  ],
})
export class PayrollRunsPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly runModalOpen = signal(false);
  readonly deleteTarget = signal<PayrollRun | null>(null);
  readonly selectedRunId = signal<number | null>(this.store.payrollRuns()[0]?.id ?? null);

  readonly selectedRun = computed(
    () =>
      this.store.payrollRuns().find((r) => r.id === this.selectedRunId()) ??
      this.store.payrollRuns()[0] ??
      null,
  );

  readonly newRunForm = this.fb.nonNullable.group({
    periodLabel: ['December 2026', Validators.required],
    payDate: ['2026-12-31', Validators.required],
  });

  readonly lineColumns: TableColumn<PayrollEmployeeLine>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'employeeName', label: 'Employee' },
    { key: 'payableDays', label: 'Days', align: 'right' },
    { key: 'basic', label: 'Basic', type: 'currency', align: 'right' },
    { key: 'hra', label: 'HRA', type: 'currency', align: 'right' },
    { key: 'grossSalary', label: 'Gross', type: 'currency', align: 'right' },
    { key: 'pfEmployee', label: 'PF', type: 'currency', align: 'right' },
    { key: 'professionalTax', label: 'PT', type: 'currency', align: 'right' },
    { key: 'tds', label: 'TDS', type: 'currency', align: 'right' },
    { key: 'netSalary', label: 'Net Pay', type: 'currency', align: 'right' },
  ];

  createRun(): void {
    if (this.newRunForm.invalid) {
      this.newRunForm.markAllAsTouched();
      return;
    }
    const v = this.newRunForm.getRawValue();
    const run = this.store.createPayrollRun(v.periodLabel, v.payDate);
    this.selectedRunId.set(run.id);
    this.runModalOpen.set(false);
    this.toast.success('Payroll calculated', `${run.periodLabel} computed for ${run.employeeCount} employees.`);
  }

  advance(run: PayrollRun, next: PayrollRun['status']): void {
    this.store.transitionPayrollRun(run.id, next);
    this.toast.success('Payroll status updated', `${run.periodLabel} marked as ${next}.`);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deletePayrollRun(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.periodLabel} draft run removed.`);
  }
}
