import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SeparationRequest } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-separation-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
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
        <h1>Employee Separation &amp; Full &amp; Final Settlement</h1>
        <p>Notice period tracking, knowledge transfer, asset clearance, and FnF settlement payouts.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="separation-fnf" [rows]="store.separations()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Log Resignation</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table title="Active Exit Cases" [rows]="store.separations()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          <app-action-icon icon="edit" label="Edit Exit Case" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Exit Case" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Exit Case' : 'Log Resignation / Exit'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Emp Code</label><input type="text" formControlName="employeeCode" /></div>
          <div class="form-field"><label>Employee Name</label><input type="text" formControlName="employeeName" /></div>
          <div class="form-field"><label>Department</label><input type="text" formControlName="department" /></div>
          <div class="form-field"><label>Resignation Date</label><input type="date" formControlName="resignationDate" /></div>
          <div class="form-field"><label>Last Working Day</label><input type="date" formControlName="lastWorkingDay" /></div>
          <div class="form-field"><label>FnF Amount (INR)</label><input type="number" formControlName="fnfAmount" /></div>
          <div class="form-field">
            <label>Exit Stage</label>
            <select formControlName="status">
              <option value="SUBMITTED">Submitted</option>
              <option value="NOTICE_PERIOD">Notice Period</option>
              <option value="CLEARANCE">Clearance</option>
              <option value="FNF_PROCESSED">FnF Processed</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Separation Case?"
      [message]="deleteTarget() ? 'Remove exit record for ' + deleteTarget()!.employeeName + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [`.modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }`],
})
export class SeparationPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<SeparationRequest | null>(null);

  readonly form = this.fb.nonNullable.group({
    employeeCode: ['', Validators.required],
    employeeName: ['', Validators.required],
    department: ['Engineering', Validators.required],
    resignationDate: ['2026-12-02', Validators.required],
    lastWorkingDay: ['2027-01-31', Validators.required],
    fnfAmount: [125000, [Validators.required, Validators.min(0)]],
    status: ['SUBMITTED' as SeparationRequest['status']],
  });

  readonly columns: TableColumn<SeparationRequest>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'employeeName', label: 'Employee' },
    { key: 'department', label: 'Department' },
    { key: 'resignationDate', label: 'Resigned On' },
    { key: 'lastWorkingDay', label: 'Last Working Day' },
    { key: 'noticeDays', label: 'Notice (Days)', align: 'right' },
    { key: 'fnfAmount', label: 'FnF Settlement', type: 'currency', align: 'right' },
    { key: 'status', label: 'Exit Stage', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ employeeCode: 'EMP-0108', employeeName: '', department: 'Engineering', resignationDate: '2026-12-02', lastWorkingDay: '2027-01-31', fnfAmount: 125000, status: 'SUBMITTED' });
    this.modalOpen.set(true);
  }

  openEdit(row: SeparationRequest): void {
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
      this.store.updateSeparation(id, v);
      this.toast.success('Exit updated', v.employeeName);
    } else {
      this.store.addSeparation({ ...v, noticeDays: 60, ktCompleted: false, assetsReturned: false });
      this.toast.success('Resignation logged', v.employeeName);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteSeparation(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `Exit record for ${t.employeeName} deleted.`);
  }
}
