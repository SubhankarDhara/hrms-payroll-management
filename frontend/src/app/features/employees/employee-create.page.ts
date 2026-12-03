import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmploymentType } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-employee-create-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1>Onboard New Employee</h1>
        <p>Create employee record with company, branch, reporting manager, and Indian statutory identifiers.</p>
      </div>
      <a routerLink="/app/employees" class="btn-secondary">← Back to Directory</a>
    </div>

    <form [formGroup]="form" (ngSubmit)="submit()" class="card">
      <div class="form-grid">
        <div class="form-field">
          <label>Full Name</label>
          <input type="text" formControlName="fullName" placeholder="Divya Iyer" />
        </div>
        <div class="form-field">
          <label>Work Email</label>
          <input type="email" formControlName="email" placeholder="divya.iyer@acme.in" />
        </div>
        <div class="form-field">
          <label>Phone</label>
          <input type="text" formControlName="phone" placeholder="+91 98401 33445" />
        </div>
        <div class="form-field">
          <label>Company</label>
          <select formControlName="companyName">
            @for (c of store.companies(); track c.id) {
              <option [value]="c.name">{{ c.name }}</option>
            }
          </select>
        </div>
        <div class="form-field">
          <label>Branch</label>
          <select formControlName="branchName">
            @for (b of store.branches(); track b.id) {
              <option [value]="b.name">{{ b.name }}</option>
            }
          </select>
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
          <input type="text" formControlName="designation" placeholder="Senior Engineer" />
        </div>
        <div class="form-field">
          <label>Reporting Manager</label>
          <input type="text" formControlName="reportingManager" placeholder="Raghavendra Rao" />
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
          <label>Joining Date</label>
          <input type="date" formControlName="joiningDate" />
        </div>
        <div class="form-field">
          <label>Annual CTC (INR)</label>
          <input type="number" formControlName="ctcAnnual" />
        </div>
        <div class="form-field">
          <label>Emergency Contact</label>
          <input type="text" formControlName="emergencyContact" placeholder="Name (+91 ...)" />
        </div>
      </div>

      <div class="submit-row">
        <a routerLink="/app/employees" class="btn-secondary">Cancel</a>
        <button type="submit" class="btn-primary">Create Employee Record</button>
      </div>
    </form>
  `,
  styles: [
    `
      .submit-row {
        margin-top: 1.35rem;
        display: flex;
        justify-content: flex-end;
        gap: 0.7rem;
      }
    `,
  ],
})
export class EmployeeCreatePage {
  private readonly fb = inject(FormBuilder);
  readonly store = inject(HrWorkspaceStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    companyName: ['Acme Technologies India Pvt Ltd', Validators.required],
    branchName: ['Bengaluru Indiranagar HQ', Validators.required],
    department: ['Engineering', Validators.required],
    designation: ['', Validators.required],
    reportingManager: ['Raghavendra Rao', Validators.required],
    employmentType: ['FULL_TIME' as EmploymentType],
    joiningDate: ['2026-12-02', Validators.required],
    ctcAnnual: [1200000, [Validators.required, Validators.min(100000)]],
    emergencyContact: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const created = this.store.addEmployee({
      ...v,
      probationMonths: 6,
      status: 'PROBATION',
      location: v.branchName.split(' ')[0] || 'Bengaluru',
      panMasked: 'PENDING',
      uanNumber: 'Pending UAN',
      bankMasked: 'Pending Verification',
    });
    this.toast.success('Employee created', `${created.employeeCode} — ${created.fullName}`);
    void this.router.navigate(['/app/employees', created.id]);
  }
}
