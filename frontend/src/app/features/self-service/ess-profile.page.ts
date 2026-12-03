import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { EmployeeProfileCardComponent } from '../../shared/components/employee-profile-card.component';
import { FileUploadComponent } from '../../shared/components/file-upload.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';

@Component({
  selector: 'app-ess-profile-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    EmployeeProfileCardComponent,
    FileUploadComponent,
    WorkspaceNoticeComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>My Profile & Employment Documents</h1>
        <p>View your official employment record and update permitted contact details.</p>
      </div>
    </div>

    <app-workspace-notice />

    @if (employee(); as emp) {
      <div class="stack">
        <app-employee-profile-card [employee]="emp" />

        <div class="grid-2">
          <form [formGroup]="contactForm" (ngSubmit)="saveContact()" class="card">
            <h3 class="card-title">Update Permitted Contact Info</h3>
            <div class="stack-sm">
              <div class="form-field">
                <label>Personal Phone</label>
                <input type="text" formControlName="phone" />
              </div>
              <div class="form-field">
                <label>Emergency Contact</label>
                <input type="text" formControlName="emergencyContact" />
              </div>
              <button type="submit" class="btn-primary">Save Changes</button>
            </div>
          </form>

          <div class="card">
            <h3 class="card-title">My Documents & Statutory IDs</h3>
            <div class="kv">
              <div><span>PAN</span><strong>{{ emp.panMasked }}</strong></div>
              <div><span>PF UAN</span><strong>{{ emp.uanNumber }}</strong></div>
              <div><span>Bank Account</span><strong>{{ emp.bankMasked }}</strong></div>
            </div>
            <div class="mt">
              <app-file-upload label="Upload Investment Proof / Tax Declaration" (filePicked)="onDoc($event)" />
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .stack {
        display: grid;
        gap: 1rem;
      }
      .stack-sm {
        display: grid;
        gap: 0.85rem;
      }
      .kv {
        display: grid;
        gap: 0.5rem;
        font-size: 0.87rem;
      }
      .kv > div {
        display: flex;
        justify-content: space-between;
        border-bottom: 1px solid #f1f5f9;
        padding-bottom: 0.4rem;
      }
      .mt {
        margin-top: 0.9rem;
      }
    `,
  ],
})
export class EssProfilePage {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(HrWorkspaceStore);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly employee = computed(() => {
    const base = this.store.employees()[0];
    const user = this.authService.user();
    if (!base) return null;
    return user ? { ...base, fullName: user.fullName, email: user.email } : base;
  });

  readonly contactForm = this.fb.nonNullable.group({
    phone: [this.store.employees()[0]?.phone ?? '', Validators.required],
    emergencyContact: [this.store.employees()[0]?.emergencyContact ?? '', Validators.required],
  });

  saveContact(): void {
    if (this.contactForm.invalid) return;
    this.toast.success('Profile updated', 'Contact & emergency details saved.');
  }

  onDoc(file: File): void {
    this.toast.success('File attached', `${file.name} uploaded for payroll tax verification.`);
  }
}
