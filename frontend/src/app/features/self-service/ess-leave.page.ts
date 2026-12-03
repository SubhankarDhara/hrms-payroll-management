import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { LeaveApplication } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-ess-leave-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DashboardStatCardComponent,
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
        <h1>My Leave &amp; Holidays</h1>
        <p>Check available leave balances, apply for leave, or cancel pending requests.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="my-leave-history" [rows]="store.leaveApplications()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Apply Leave</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="kpi-grid">
      @for (b of store.leaveBalances(); track b.leaveTypeCode) {
        <app-dashboard-stat-card
          [label]="b.leaveTypeName"
          [value]="b.available"
          [badge]="b.leaveTypeCode"
          [hint]="'Used ' + b.used + ' of ' + b.allocated"
          accent="indigo"
        />
      }
    </div>

    <app-dynamic-data-table title="My Leave History" [rows]="store.leaveApplications()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          @if (row.status === 'PENDING') {
            <app-action-icon icon="edit" label="Edit Leave" tone="edit" (pressed)="openEdit(row)" />
            <app-action-icon icon="delete" label="Delete Leave" tone="danger" (pressed)="deleteTarget.set(row)" />
          }
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Leave Request' : 'Apply for Leave'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field">
            <label>Leave Type</label>
            <select formControlName="leaveType">
              @for (b of store.leaveBalances(); track b.leaveTypeCode) {
                <option [value]="b.leaveTypeName">{{ b.leaveTypeName }}</option>
              }
            </select>
          </div>
          <div class="form-field"><label>From Date</label><input type="date" formControlName="fromDate" /></div>
          <div class="form-field"><label>To Date</label><input type="date" formControlName="toDate" /></div>
          <div class="form-field"><label>Days</label><input type="number" formControlName="days" /></div>
          <div class="form-field"><label>Reason</label><input type="text" formControlName="reason" placeholder="Reason..." /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">{{ editingId() ? 'Update Request' : 'Submit Leave Request' }}</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Pending Leave?"
      [message]="deleteTarget() ? 'Cancel and remove ' + deleteTarget()!.leaveType + ' request?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [`.modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }`],
})
export class EssLeavePage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<LeaveApplication | null>(null);

  readonly form = this.fb.nonNullable.group({
    leaveType: ['Casual Leave', Validators.required],
    fromDate: ['2026-12-18', Validators.required],
    toDate: ['2026-12-18', Validators.required],
    days: [1, [Validators.required, Validators.min(0.5)]],
    reason: ['', Validators.required],
  });

  readonly columns: TableColumn<LeaveApplication>[] = [
    { key: 'leaveType', label: 'Leave Type' },
    { key: 'fromDate', label: 'From' },
    { key: 'toDate', label: 'To' },
    { key: 'days', label: 'Days', align: 'right' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ leaveType: 'Casual Leave', fromDate: '2026-12-18', toDate: '2026-12-18', days: 1, reason: '' });
    this.modalOpen.set(true);
  }

  openEdit(row: LeaveApplication): void {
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
      this.store.updateLeave(id, v);
      this.toast.success('Leave updated', v.leaveType);
    } else {
      this.store.submitLeave({
        employeeCode: 'EMP-0101',
        employeeName: this.authService.user()?.fullName ?? 'Employee',
        department: 'Engineering',
        leaveType: v.leaveType,
        fromDate: v.fromDate,
        toDate: v.toDate,
        days: v.days,
        reason: v.reason,
        approverName: 'Raghavendra Rao',
      });
      this.toast.success('Leave applied', 'Request submitted to reporting manager.');
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteLeave(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.leaveType} request removed.`);
  }
}
