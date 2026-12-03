import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ShiftDefinition, ShiftRosterAssignment } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-shifts-page',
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
        <h1>Shifts &amp; Roster Management</h1>
        <p>Configure fixed, rotational, night, and flexible shifts with grace timings and weekly employee rosters.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="shift-roster" [rows]="store.shiftRoster()" />
        <button type="button" class="btn-secondary" (click)="openAddRoster()">+ Assign Roster</button>
        <button type="button" class="btn-primary" (click)="openAddShift()">+ New Shift</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="stack">
      <app-dynamic-data-table title="Configured Shifts" [rows]="store.shifts()" [columns]="columns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            <app-action-icon icon="edit" label="Edit Shift" tone="edit" (pressed)="openEditShift(row)" />
            <app-action-icon icon="delete" label="Delete Shift" tone="danger" (pressed)="deleteTarget.set({ kind: 'shift', id: row.id, label: row.name })" />
          </div>
        </ng-template>
      </app-dynamic-data-table>

      <app-dynamic-data-table title="Weekly Employee Shift Roster" [rows]="store.shiftRoster()" [columns]="rosterColumns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            <app-action-icon icon="edit" label="Edit Roster" tone="edit" (pressed)="openEditRoster(row)" />
            <app-action-icon icon="delete" label="Delete Roster" tone="danger" (pressed)="deleteTarget.set({ kind: 'roster', id: row.id, label: row.employeeName })" />
          </div>
        </ng-template>
      </app-dynamic-data-table>
    </div>

    <app-form-modal [open]="shiftModalOpen()" [title]="editingShiftId() ? 'Edit Shift' : 'Create Shift'" (closed)="shiftModalOpen.set(false)">
      <form [formGroup]="shiftForm" (ngSubmit)="saveShift()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Shift Code</label><input type="text" formControlName="code" /></div>
          <div class="form-field"><label>Shift Name</label><input type="text" formControlName="name" /></div>
          <div class="form-field">
            <label>Shift Type</label>
            <select formControlName="shiftType">
              <option value="FIXED">Fixed</option>
              <option value="ROTATIONAL">Rotational</option>
              <option value="NIGHT">Night</option>
              <option value="FLEXIBLE">Flexible</option>
            </select>
          </div>
          <div class="form-field"><label>Start Time</label><input type="text" formControlName="startTime" /></div>
          <div class="form-field"><label>End Time</label><input type="text" formControlName="endTime" /></div>
          <div class="form-field"><label>Grace (Minutes)</label><input type="number" formControlName="graceMinutes" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="shiftModalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save Shift</button>
        </div>
      </form>
    </app-form-modal>

    <app-form-modal [open]="rosterModalOpen()" [title]="editingRosterId() ? 'Edit Roster Assignment' : 'Assign Shift Roster'" (closed)="rosterModalOpen.set(false)">
      <form [formGroup]="rosterForm" (ngSubmit)="saveRoster()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Employee Code</label><input type="text" formControlName="employeeCode" /></div>
          <div class="form-field"><label>Employee Name</label><input type="text" formControlName="employeeName" /></div>
          <div class="form-field"><label>Department</label><input type="text" formControlName="department" /></div>
          <div class="form-field"><label>Shift Name</label><input type="text" formControlName="shiftName" /></div>
          <div class="form-field"><label>Week Range</label><input type="text" formControlName="weekRange" /></div>
          <div class="form-field"><label>Weekly Off</label><input type="text" formControlName="weeklyOff" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="rosterModalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save Roster</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Confirm Delete"
      [message]="deleteTarget() ? 'Delete ' + deleteTarget()!.label + '?' : ''"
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
export class ShiftsPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly shiftModalOpen = signal(false);
  readonly editingShiftId = signal<number | null>(null);
  readonly rosterModalOpen = signal(false);
  readonly editingRosterId = signal<number | null>(null);
  readonly deleteTarget = signal<{ kind: 'shift' | 'roster'; id: number; label: string } | null>(null);

  readonly shiftForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    shiftType: ['FIXED' as ShiftDefinition['shiftType']],
    startTime: ['09:30', Validators.required],
    endTime: ['18:30', Validators.required],
    graceMinutes: [15, [Validators.required, Validators.min(0)]],
  });

  readonly rosterForm = this.fb.nonNullable.group({
    employeeCode: ['EMP-0101', Validators.required],
    employeeName: ['', Validators.required],
    department: ['Engineering', Validators.required],
    shiftName: ['General Day Shift', Validators.required],
    weekRange: ['08 Dec - 14 Dec 2026', Validators.required],
    weeklyOff: ['Sat, Sun', Validators.required],
  });

  readonly columns: TableColumn<ShiftDefinition>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Shift Name' },
    { key: 'shiftType', label: 'Type', type: 'badge' },
    { key: 'startTime', label: 'Start' },
    { key: 'endTime', label: 'End' },
    { key: 'graceMinutes', label: 'Grace (Min)', align: 'right' },
    { key: 'assignedCount', label: 'Assigned Employees', align: 'right' },
  ];

  readonly rosterColumns: TableColumn<ShiftRosterAssignment>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'employeeName', label: 'Employee' },
    { key: 'department', label: 'Department' },
    { key: 'shiftName', label: 'Assigned Shift' },
    { key: 'weekRange', label: 'Week Range' },
    { key: 'weeklyOff', label: 'Weekly Off' },
    { key: 'status', label: 'Roster Status', type: 'badge' },
  ];

  openAddShift(): void {
    this.editingShiftId.set(null);
    this.shiftForm.reset({ code: '', name: '', shiftType: 'FIXED', startTime: '09:30', endTime: '18:30', graceMinutes: 15 });
    this.shiftModalOpen.set(true);
  }

  openEditShift(row: ShiftDefinition): void {
    this.editingShiftId.set(row.id);
    this.shiftForm.patchValue(row);
    this.shiftModalOpen.set(true);
  }

  saveShift(): void {
    if (this.shiftForm.invalid) {
      this.shiftForm.markAllAsTouched();
      return;
    }
    const v = this.shiftForm.getRawValue();
    const id = this.editingShiftId();
    if (id) {
      this.store.updateShift(id, { ...v, code: v.code.toUpperCase() });
      this.toast.success('Shift updated', v.name);
    } else {
      this.store.addShift({ ...v, code: v.code.toUpperCase(), assignedCount: 0 });
      this.toast.success('Shift created', v.name);
    }
    this.shiftModalOpen.set(false);
  }

  openAddRoster(): void {
    this.editingRosterId.set(null);
    this.rosterForm.reset({ employeeCode: 'EMP-0101', employeeName: '', department: 'Engineering', shiftName: 'General Day Shift', weekRange: '08 Dec - 14 Dec 2026', weeklyOff: 'Sat, Sun' });
    this.rosterModalOpen.set(true);
  }

  openEditRoster(row: ShiftRosterAssignment): void {
    this.editingRosterId.set(row.id);
    this.rosterForm.patchValue(row);
    this.rosterModalOpen.set(true);
  }

  saveRoster(): void {
    if (this.rosterForm.invalid) {
      this.rosterForm.markAllAsTouched();
      return;
    }
    const v = this.rosterForm.getRawValue();
    const id = this.editingRosterId();
    if (id) {
      this.store.updateRoster(id, v);
      this.toast.success('Roster updated', v.employeeName);
    } else {
      this.store.addRoster({ ...v, shiftCode: 'GEN', status: 'ACTIVE' });
      this.toast.success('Roster assigned', v.employeeName);
    }
    this.rosterModalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    if (t.kind === 'shift') this.store.deleteShift(t.id);
    else this.store.deleteRoster(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.label} removed.`);
  }
}
