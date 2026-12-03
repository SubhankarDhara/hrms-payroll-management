import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SalaryComponentRule, SalaryStructure } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-payroll-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DynamicDataTableComponent,
    WorkspaceNoticeComponent,
    ExportMenuComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Salary Structures &amp; Statutory Rules</h1>
        <p>Effective-dated Indian CTC templates covering Basic, HRA, Conveyance, PF, ESI, Professional Tax, and TDS.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="salary-structures" [rows]="store.salaryStructures()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ New Structure</button>
        <a routerLink="/app/payroll/runs" class="btn-secondary">Monthly Runs →</a>
      </div>
    </div>

    <app-workspace-notice />

    <div class="stack">
      <app-dynamic-data-table title="Effective-Dated Salary Structures" [rows]="store.salaryStructures()" [columns]="columns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            <app-action-icon icon="edit" label="Edit Structure" tone="edit" (pressed)="openEdit(row)" />
            <app-action-icon icon="delete" label="Delete Structure" tone="danger" (pressed)="deleteTarget.set(row)" />
          </div>
        </ng-template>
      </app-dynamic-data-table>

      <app-dynamic-data-table title="Salary Components &amp; Statutory Rules" [rows]="store.salaryComponents()" [columns]="componentColumns" />
    </div>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Salary Structure' : 'New Salary Structure'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Code</label><input type="text" formControlName="code" /></div>
          <div class="form-field"><label>Structure Name</label><input type="text" formControlName="name" /></div>
          <div class="form-field"><label>Effective From</label><input type="date" formControlName="effectiveFrom" /></div>
          <div class="form-field"><label>Basic %</label><input type="number" formControlName="basicPct" /></div>
          <div class="form-field"><label>HRA % of Basic</label><input type="number" formControlName="hraPct" /></div>
          <div class="form-field"><label>PF Employee %</label><input type="number" formControlName="pfEmployeePct" /></div>
          <div class="form-field"><label>PT Monthly (INR)</label><input type="number" formControlName="ptMonthly" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save Structure</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Salary Structure?"
      [message]="deleteTarget() ? 'Remove structure ' + deleteTarget()!.name + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .stack { display: grid; gap: 1rem; }
      .modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }
    `,
  ],
})
export class PayrollPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<SalaryStructure | null>(null);

  readonly form = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    effectiveFrom: ['2026-04-01', Validators.required],
    basicPct: [50, [Validators.required, Validators.min(1)]],
    hraPct: [40, [Validators.required, Validators.min(0)]],
    pfEmployeePct: [12, [Validators.required, Validators.min(0)]],
    ptMonthly: [200, [Validators.required, Validators.min(0)]],
  });

  readonly columns: TableColumn<SalaryStructure>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Structure Name' },
    { key: 'effectiveFrom', label: 'Effective From' },
    { key: 'basicPct', label: 'Basic %', align: 'right' },
    { key: 'hraPct', label: 'HRA % of Basic', align: 'right' },
    { key: 'pfEmployeePct', label: 'PF %', align: 'right' },
    { key: 'ptMonthly', label: 'PT (INR)', type: 'currency', align: 'right' },
    { key: 'assignedEmployees', label: 'Employees', align: 'right' },
  ];

  readonly componentColumns: TableColumn<SalaryComponentRule>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Component Name' },
    { key: 'category', label: 'Type', type: 'badge' },
    { key: 'calculationType', label: 'Calculation Basis' },
    { key: 'formulaValue', label: 'Rule / Formula' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ code: '', name: '', effectiveFrom: '2026-04-01', basicPct: 50, hraPct: 40, pfEmployeePct: 12, ptMonthly: 200 });
    this.modalOpen.set(true);
  }

  openEdit(row: SalaryStructure): void {
    this.editingId.set(row.id);
    this.form.patchValue(row);
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateSalaryStructure(id, { ...v, code: v.code.toUpperCase() });
      this.toast.success('Structure updated', v.name);
    } else {
      this.store.addSalaryStructure({
        ...v,
        code: v.code.toUpperCase(),
        conveyanceFixed: 1600,
        pfEmployerPct: v.pfEmployeePct,
        esiApplicableLimit: 21000,
        assignedEmployees: 0,
      });
      this.toast.success('Structure created', v.name);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteSalaryStructure(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.name} removed.`);
  }
}
