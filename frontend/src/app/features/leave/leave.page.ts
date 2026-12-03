import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LeaveApplication, LeaveBalance } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ApprovalDialogComponent } from '../../shared/dialogs/approval-dialog.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-leave-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DashboardStatCardComponent,
    DynamicDataTableComponent,
    ApprovalDialogComponent,
    WorkspaceNoticeComponent,
    ExportMenuComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Leave Management</h1>
        <p>Configurable leave policies, balances, applications, and manager/HR approvals.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="leave-applications" [rows]="store.leaveApplications()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Apply Leave</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="kpi-grid">
      @for (bal of store.leaveBalances(); track bal.leaveTypeCode) {
        <app-dashboard-stat-card
          [label]="bal.leaveTypeName"
          [value]="bal.available"
          [badge]="bal.leaveTypeCode"
          [hint]="'Allocated: ' + bal.allocated + ' · Used: ' + bal.used"
          accent="indigo"
        />
      }
    </div>

    <div class="stack">
      <app-dynamic-data-table title="Leave Applications" [rows]="store.leaveApplications()" [columns]="columns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            @if (row.status === 'PENDING') {
              <app-action-icon icon="review" label="Review Leave" tone="primary" (pressed)="selectedLeave.set(row)" />
            }
            <app-action-icon icon="edit" label="Edit Leave" tone="edit" (pressed)="openEdit(row)" />
            <app-action-icon icon="delete" label="Delete Leave" tone="danger" (pressed)="deleteTarget.set(row)" />
          </div>
        </ng-template>
      </app-dynamic-data-table>

      <app-dynamic-data-table title="Leave Types &amp; Policy Quotas" [rows]="store.leaveBalances()" [columns]="policyColumns" />
    </div>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Leave Request' : 'Apply for Leave'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Employee Name</label><input type="text" formControlName="employeeName" /></div>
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
          <div class="form-field"><label>Reason</label><input type="text" formControlName="reason" placeholder="Reason for leave" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">{{ editingId() ? 'Update' : 'Submit Application' }}</button>
        </div>
      </form>
    </app-form-modal>

    <app-approval-dialog
      [open]="!!selectedLeave()"
      title="Review Leave Request"
      [subtitle]="selectedLeave() ? selectedLeave()!.employeeName + ' — ' + selectedLeave()!.leaveType + ' (' + selectedLeave()!.days + 'd)' : ''"
      (approved)="decide('APPROVED')"
      (rejected)="decide('REJECTED')"
      (cancelled)="selectedLeave.set(null)"
    />

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Leave Application?"
      [message]="deleteTarget() ? 'Delete leave request for ' + deleteTarget()!.employeeName + '?' : ''"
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
export class LeavePage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly selectedLeave = signal<LeaveApplication | null>(null);
  readonly deleteTarget = signal<LeaveApplication | null>(null);

  readonly form = this.fb.nonNullable.group({
    employeeName: ['Aarav Sharma', Validators.required],
    leaveType: ['Casual Leave', Validators.required],
    fromDate: ['2026-12-15', Validators.required],
    toDate: ['2026-12-15', Validators.required],
    days: [1, [Validators.required, Validators.min(0.5)]],
    reason: ['', Validators.required],
  });

  readonly columns: TableColumn<LeaveApplication>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'employeeName', label: 'Employee' },
    { key: 'department', label: 'Department' },
    { key: 'leaveType', label: 'Leave Type' },
    { key: 'fromDate', label: 'From' },
    { key: 'toDate', label: 'To' },
    { key: 'days', label: 'Days', align: 'right' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  readonly policyColumns: TableColumn<LeaveBalance>[] = [
    { key: 'leaveTypeCode', label: 'Code' },
    { key: 'leaveTypeName', label: 'Leave Type' },
    { key: 'allocated', label: 'Annual Quota', align: 'right' },
    { key: 'used', label: 'Used', align: 'right' },
    { key: 'pending', label: 'Pending', align: 'right' },
    { key: 'available', label: 'Available', align: 'right' },
    { key: 'carryForwardMax', label: 'Max Carry Forward', align: 'right' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ employeeName: 'Aarav Sharma', leaveType: 'Casual Leave', fromDate: '2026-12-15', toDate: '2026-12-15', days: 1, reason: '' });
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
      this.toast.success('Leave updated', v.employeeName);
    } else {
      this.store.submitLeave({
        employeeCode: 'EMP-0101',
        employeeName: v.employeeName,
        department: 'Engineering',
        leaveType: v.leaveType,
        fromDate: v.fromDate,
        toDate: v.toDate,
        days: v.days,
        reason: v.reason,
        approverName: 'Raghavendra Rao',
      });
      this.toast.success('Leave submitted', 'Application queued for manager approval.');
    }
    this.modalOpen.set(false);
  }

  decide(decision: 'APPROVED' | 'REJECTED'): void {
    const leave = this.selectedLeave();
    if (!leave) return;
    this.store.decideLeave(leave.id, decision);
    this.selectedLeave.set(null);
    this.toast.success('Leave updated', `${leave.employeeName}: ${decision}`);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteLeave(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `Leave application for ${t.employeeName} deleted.`);
  }
}
