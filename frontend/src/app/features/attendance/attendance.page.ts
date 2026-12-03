import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AttendanceRecord, AttendanceStatus } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ApprovalDialogComponent } from '../../shared/dialogs/approval-dialog.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-attendance-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DynamicDataTableComponent,
    ExportMenuComponent,
    ApprovalDialogComponent,
    WorkspaceNoticeComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Attendance &amp; Regularizations</h1>
        <p>Daily Web, Biometric, and GPS punches, overtime tracking, and regularization approvals.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="attendance-register" [rows]="store.attendanceRecords()" />
        <button type="button" class="btn-secondary" (click)="punchNow()">Quick Check-In / Out</button>
        <button type="button" class="btn-primary" (click)="openAdd()">+ Manual Entry</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table title="Daily Attendance Register" [rows]="store.attendanceRecords()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          @if (row.regularizationStatus === 'PENDING') {
            <app-action-icon icon="review" label="Review Regularization" tone="primary" (pressed)="selectedRecord.set(row)" />
          }
          <app-action-icon icon="edit" label="Edit Attendance" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Attendance" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Attendance Record' : 'Add Manual Attendance'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Emp Code</label><input type="text" formControlName="employeeCode" /></div>
          <div class="form-field"><label>Employee Name</label><input type="text" formControlName="employeeName" /></div>
          <div class="form-field"><label>Date</label><input type="date" formControlName="date" /></div>
          <div class="form-field"><label>Check In</label><input type="text" formControlName="checkIn" placeholder="09:30" /></div>
          <div class="form-field"><label>Check Out</label><input type="text" formControlName="checkOut" placeholder="18:30" /></div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option value="PRESENT">Present</option>
              <option value="WORK_FROM_HOME">Work From Home</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="ON_DUTY">On Duty</option>
              <option value="PAID_LEAVE">Paid Leave</option>
              <option value="ABSENT">Absent</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save</button>
        </div>
      </form>
    </app-form-modal>

    <app-approval-dialog
      [open]="!!selectedRecord()"
      title="Attendance Regularization"
      [subtitle]="selectedRecord() ? selectedRecord()!.employeeName + ' (' + selectedRecord()!.date + ')' : ''"
      (approved)="decide('APPROVED')"
      (rejected)="decide('REJECTED')"
      (cancelled)="selectedRecord.set(null)"
    />

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Attendance Entry?"
      [message]="deleteTarget() ? 'Remove attendance log for ' + deleteTarget()!.employeeName + ' (' + deleteTarget()!.date + ')?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [`.modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }`],
})
export class AttendancePage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly selectedRecord = signal<AttendanceRecord | null>(null);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<AttendanceRecord | null>(null);

  readonly form = this.fb.nonNullable.group({
    employeeCode: ['EMP-0101', Validators.required],
    employeeName: ['', Validators.required],
    date: ['2026-12-02', Validators.required],
    checkIn: ['09:30'],
    checkOut: ['18:30'],
    status: ['PRESENT' as AttendanceStatus],
  });

  readonly columns: TableColumn<AttendanceRecord>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'employeeName', label: 'Employee' },
    { key: 'date', label: 'Date' },
    { key: 'shiftName', label: 'Shift' },
    { key: 'checkIn', label: 'In' },
    { key: 'checkOut', label: 'Out' },
    { key: 'workHours', label: 'Hours', align: 'right' },
    { key: 'source', label: 'Source', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ employeeCode: 'EMP-0101', employeeName: '', date: '2026-12-02', checkIn: '09:30', checkOut: '18:30', status: 'PRESENT' });
    this.modalOpen.set(true);
  }

  openEdit(row: AttendanceRecord): void {
    this.editingId.set(row.id);
    this.form.patchValue({
      employeeCode: row.employeeCode,
      employeeName: row.employeeName,
      date: row.date,
      checkIn: row.checkIn ?? '',
      checkOut: row.checkOut ?? '',
      status: row.status,
    });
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
      this.store.updateAttendance(id, { ...v, checkIn: v.checkIn || null, checkOut: v.checkOut || null });
      this.toast.success('Attendance updated', v.employeeName);
    } else {
      this.store.addAttendance({
        ...v,
        department: 'Engineering',
        shiftName: 'General (09:30 - 18:30)',
        checkIn: v.checkIn || null,
        checkOut: v.checkOut || null,
        workHours: 8.5,
        overtimeHours: 0,
        source: 'MANUAL',
        regularizationStatus: 'NONE',
      });
      this.toast.success('Attendance added', v.employeeName);
    }
    this.modalOpen.set(false);
  }

  punchNow(): void {
    const result = this.store.toggleCheckIn('EMP-0101', 'Aarav Sharma', 'Engineering');
    this.toast.success('Attendance punch recorded', result);
  }

  decide(decision: 'APPROVED' | 'REJECTED'): void {
    const rec = this.selectedRecord();
    if (!rec) return;
    this.store.decideRegularization(rec.id, decision);
    this.selectedRecord.set(null);
    this.toast.success('Regularization updated', `${rec.employeeName}: ${decision}`);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteAttendance(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `Attendance record for ${t.employeeName} deleted.`);
  }
}
