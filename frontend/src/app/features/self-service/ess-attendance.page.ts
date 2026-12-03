import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { AttendanceRecord } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-ess-attendance-page',
  standalone: true,
  imports: [DynamicDataTableComponent, WorkspaceNoticeComponent, ExportMenuComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>My Attendance</h1>
        <p>Check-in/out logs, shift timings, and regularization status.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="my-attendance" [rows]="store.attendanceRecords()" />
        <button type="button" class="btn-primary" (click)="punch()">Check-In / Check-Out</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table
      title="My Attendance History"
      [rows]="store.attendanceRecords()"
      [columns]="columns"
    />
  `,
})
export class EssAttendancePage {
  readonly store = inject(HrWorkspaceStore);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly columns: TableColumn<AttendanceRecord>[] = [
    { key: 'date', label: 'Date' },
    { key: 'shiftName', label: 'Shift' },
    { key: 'checkIn', label: 'Check In' },
    { key: 'checkOut', label: 'Check Out' },
    { key: 'workHours', label: 'Hours', align: 'right' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'regularizationStatus', label: 'Regularization', type: 'badge' },
  ];

  punch(): void {
    const name = this.authService.user()?.fullName ?? 'Employee';
    const msg = this.store.toggleCheckIn('EMP-0101', name, 'Engineering');
    this.toast.success('Punch recorded', msg);
  }
}
