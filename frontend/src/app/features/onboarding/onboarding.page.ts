import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { OnboardingTask } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-onboarding-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DynamicDataTableComponent,
    StatusBadgeComponent,
    WorkspaceNoticeComponent,
    ExportMenuComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Employee Onboarding</h1>
        <p>Track pre-joining checklists, identity verification, bank collection, policy acceptance, and IT assets.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="onboarding-cohorts" [rows]="store.onboardingTasks()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Add Onboarding</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="kpi-grid">
      @for (task of store.onboardingTasks(); track task.id) {
        <div class="card">
          <div class="top">
            <div>
              <strong>{{ task.employeeName }}</strong>
              <div class="muted">{{ task.employeeCode }} · {{ task.department }}</div>
            </div>
            <app-status-badge [status]="task.status" />
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="(task.checklistDone / task.checklistTotal) * 100"></div>
          </div>
          <div class="checks">
            <span>Checklist: {{ task.checklistDone }}/{{ task.checklistTotal }}</span>
            <span>KYC: {{ task.kycStatus }}</span>
            <span>Bank: {{ task.bankCollected ? 'Done' : 'Pending' }}</span>
          </div>
        </div>
      }
    </div>

    <app-dynamic-data-table title="All Onboarding Cohorts" [rows]="store.onboardingTasks()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          <app-action-icon icon="edit" label="Edit Onboarding" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Onboarding" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Onboarding Cohort' : 'Add Onboarding Cohort'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Employee Code</label><input type="text" formControlName="employeeCode" /></div>
          <div class="form-field"><label>Employee Name</label><input type="text" formControlName="employeeName" /></div>
          <div class="form-field"><label>Department</label><input type="text" formControlName="department" /></div>
          <div class="form-field"><label>Joining Date</label><input type="date" formControlName="joiningDate" /></div>
          <div class="form-field"><label>Checklist Completed (of 8)</label><input type="number" formControlName="checklistDone" /></div>
          <div class="form-field">
            <label>KYC Status</label>
            <select formControlName="kycStatus">
              <option value="PENDING">Pending</option>
              <option value="VERIFIED">Verified</option>
            </select>
          </div>
          <div class="form-field">
            <label>Onboarding Status</label>
            <select formControlName="status">
              <option value="IN_PROGRESS">In Progress</option>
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
      title="Delete Onboarding Record?"
      [message]="deleteTarget() ? 'Delete onboarding tracker for ' + deleteTarget()!.employeeName + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .top { display: flex; justify-content: space-between; align-items: start; gap: 0.5rem; }
      .muted { font-size: 0.74rem; color: #6b7280; }
      .progress-bar { height: 6px; background: #e5e7eb; border-radius: 999px; margin: 0.65rem 0; overflow: hidden; }
      .progress-fill { height: 100%; background: linear-gradient(90deg, #4f46e5, #0ea5e9); }
      .checks { display: flex; flex-wrap: wrap; gap: 0.45rem; font-size: 0.72rem; color: #4b5563; }
      .modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }
    `,
  ],
})
export class OnboardingPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<OnboardingTask | null>(null);

  readonly columns: TableColumn<OnboardingTask>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'employeeName', label: 'Employee' },
    { key: 'department', label: 'Department' },
    { key: 'joiningDate', label: 'Joining Date' },
    { key: 'kycStatus', label: 'KYC', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  readonly form = this.fb.nonNullable.group({
    employeeCode: ['', Validators.required],
    employeeName: ['', Validators.required],
    department: ['Engineering', Validators.required],
    joiningDate: ['2026-12-15', Validators.required],
    checklistDone: [4, [Validators.required, Validators.min(0), Validators.max(8)]],
    kycStatus: ['PENDING' as OnboardingTask['kycStatus']],
    status: ['IN_PROGRESS' as OnboardingTask['status']],
  });

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ employeeCode: 'EMP-0116', employeeName: '', department: 'Engineering', joiningDate: '2026-12-15', checklistDone: 3, kycStatus: 'PENDING', status: 'IN_PROGRESS' });
    this.modalOpen.set(true);
  }

  openEdit(row: OnboardingTask): void {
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
      this.store.updateOnboarding(id, v);
      this.toast.success('Onboarding updated', v.employeeName);
    } else {
      this.store.addOnboarding({
        ...v,
        checklistTotal: 8,
        bankCollected: v.checklistDone >= 5,
        policyAccepted: v.checklistDone >= 6,
        assetAllocated: v.checklistDone >= 8,
      });
      this.toast.success('Onboarding added', v.employeeName);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteOnboarding(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.employeeName} onboarding removed.`);
  }
}
