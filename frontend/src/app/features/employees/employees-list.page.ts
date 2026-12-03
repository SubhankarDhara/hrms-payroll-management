import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EmployeeLifecycleStatus, EmployeeRecord, EmploymentType } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-employees-list-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DynamicDataTableComponent,
    ExportMenuComponent,
    WorkspaceNoticeComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Employee Directory</h1>
        <p>Centralized employee lifecycle, department allocation, and CTC registry.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="employees-directory" [rows]="store.employees()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ New Employee</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table
      [rows]="store.employees()"
      [columns]="columns"
      searchPlaceholder="Search by code, name, department, designation..."
      (rowClick)="openDetail($event)"
    >
      <ng-template #actions let-row>
        <div class="inline-actions">
          <app-action-icon icon="view" label="View Profile" tone="neutral" [link]="['/app/employees', row.id]" />
          <app-action-icon icon="edit" label="Edit Employee" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Employee" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal
      [open]="modalOpen()"
      [title]="editingId() ? 'Edit Employee' : 'Add New Employee'"
      subtitle="Enter official employment and CTC details."
      [wide]="true"
      (closed)="modalOpen.set(false)"
    >
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field">
            <label>Full Name</label>
            <input type="text" formControlName="fullName" placeholder="Divya Iyer" />
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
              <span class="field-error">Full name is required.</span>
            }
          </div>
          <div class="form-field">
            <label>Work Email</label>
            <input type="email" formControlName="email" placeholder="divya@acme.in" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="field-error">Valid work email is required.</span>
            }
          </div>
          <div class="form-field">
            <label>Phone</label>
            <input type="text" formControlName="phone" placeholder="+91 98401 33445" />
            @if (form.controls.phone.touched && form.controls.phone.invalid) {
              <span class="field-error">Phone is required.</span>
            }
          </div>
          <div class="form-field">
            <label>Department</label>
            <select formControlName="department">
              @for (d of store.departments(); track d.id) {
                <option [value]="d.name">{{ d.name }}</option>
              }
            </select>
          </div>
          <div class="form-field">
            <label>Designation</label>
            <input type="text" formControlName="designation" placeholder="Senior Software Engineer" />
            @if (form.controls.designation.touched && form.controls.designation.invalid) {
              <span class="field-error">Designation is required.</span>
            }
          </div>
          <div class="form-field">
            <label>Location</label>
            <input type="text" formControlName="location" placeholder="Bengaluru" />
          </div>
          <div class="form-field">
            <label>Employment Type</label>
            <select formControlName="employmentType">
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERN">Intern</option>
            </select>
          </div>
          <div class="form-field">
            <label>Lifecycle Status</label>
            <select formControlName="status">
              <option value="ONBOARDING">Onboarding</option>
              <option value="PROBATION">Probation</option>
              <option value="ACTIVE">Active</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="RESIGNED">Resigned</option>
            </select>
          </div>
          <div class="form-field">
            <label>Annual CTC (INR)</label>
            <input type="number" formControlName="ctcAnnual" />
            @if (form.controls.ctcAnnual.touched && form.controls.ctcAnnual.invalid) {
              <span class="field-error">CTC must be at least ₹1,00,000.</span>
            }
          </div>
          <div class="form-field">
            <label>Joining Date</label>
            <input type="date" formControlName="joiningDate" />
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">{{ editingId() ? 'Save Changes' : 'Create Employee' }}</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Employee?"
      [message]="deleteTarget() ? 'Remove ' + deleteTarget()!.fullName + ' (' + deleteTarget()!.employeeCode + ') from directory?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .modal-actions {
        margin-top: 1rem;
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
      }
    `,
  ],
})
export class EmployeesListPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<EmployeeRecord | null>(null);

  readonly columns: TableColumn<EmployeeRecord>[] = [
    { key: 'employeeCode', label: 'Emp Code' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'department', label: 'Department' },
    { key: 'designation', label: 'Designation' },
    { key: 'location', label: 'Location' },
    { key: 'ctcAnnual', label: 'Annual CTC', type: 'currency', align: 'right' },
    { key: 'status', label: 'Lifecycle', type: 'badge' },
  ];

  readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    department: ['Engineering', Validators.required],
    designation: ['', Validators.required],
    location: ['Bengaluru', Validators.required],
    employmentType: ['FULL_TIME' as EmploymentType],
    status: ['PROBATION' as EmployeeLifecycleStatus],
    ctcAnnual: [1200000, [Validators.required, Validators.min(100000)]],
    joiningDate: ['2026-12-02', Validators.required],
  });

  openDetail(row: EmployeeRecord): void {
    void this.router.navigate(['/app/employees', row.id]);
  }

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({
      fullName: '',
      email: '',
      phone: '',
      department: 'Engineering',
      designation: '',
      location: 'Bengaluru',
      employmentType: 'FULL_TIME',
      status: 'PROBATION',
      ctcAnnual: 1200000,
      joiningDate: '2026-12-02',
    });
    this.modalOpen.set(true);
  }

  openEdit(row: EmployeeRecord): void {
    this.editingId.set(row.id);
    this.form.patchValue({
      fullName: row.fullName,
      email: row.email,
      phone: row.phone,
      department: row.department,
      designation: row.designation,
      location: row.location,
      employmentType: row.employmentType,
      status: row.status,
      ctcAnnual: row.ctcAnnual,
      joiningDate: row.joiningDate,
    });
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Validation error', 'Please complete all highlighted fields.');
      return;
    }
    const v = this.form.getRawValue();
    const id = this.editingId();
    if (id) {
      this.store.updateEmployee(id, v);
      this.toast.success('Employee updated', `${v.fullName} record saved.`);
    } else {
      const created = this.store.addEmployee({
        ...v,
        companyName: 'Acme Technologies India Pvt Ltd',
        branchName: 'Bengaluru Indiranagar HQ',
        reportingManager: 'Raghavendra Rao',
        probationMonths: 6,
        panMasked: 'PENDING',
        uanNumber: 'Pending UAN',
        bankMasked: 'Pending Verification',
        emergencyContact: 'Pending Contact',
      });
      this.toast.success('Employee added', `${created.employeeCode} — ${created.fullName}`);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.store.deleteEmployee(target.id);
    this.deleteTarget.set(null);
    this.toast.success('Employee deleted', `${target.fullName} removed from directory.`);
  }
}
