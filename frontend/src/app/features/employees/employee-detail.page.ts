import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActivityTimelineComponent, TimelineEntry } from '../../shared/components/activity-timeline.component';
import { EmployeeProfileCardComponent } from '../../shared/components/employee-profile-card.component';
import { FileUploadComponent } from '../../shared/components/file-upload.component';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-employee-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    EmployeeProfileCardComponent,
    ActivityTimelineComponent,
    FileUploadComponent,
    InrCurrencyPipe,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Employee 360° Profile</h1>
        <p>Personal details, compensation, lifecycle history, and compliance documents.</p>
      </div>
      <a routerLink="/app/employees" class="btn-secondary">← Directory</a>
    </div>

    @if (employee(); as emp) {
      <div class="detail-stack">
        <app-employee-profile-card [employee]="emp" />

        <div class="grid-2">
          <div class="card">
            <h3 class="card-title">Employment & Statutory Details</h3>
            <div class="kv-grid">
              <div><span>Email</span><strong>{{ emp.email }}</strong></div>
              <div><span>Phone</span><strong>{{ emp.phone }}</strong></div>
              <div><span>Company</span><strong>{{ emp.companyName }}</strong></div>
              <div><span>Employment Type</span><strong>{{ emp.employmentType }}</strong></div>
              <div><span>Annual CTC</span><strong>{{ emp.ctcAnnual | inr }}</strong></div>
              <div><span>PAN (Masked)</span><strong>{{ emp.panMasked }}</strong></div>
              <div><span>PF UAN</span><strong>{{ emp.uanNumber }}</strong></div>
              <div><span>Bank Account</span><strong>{{ emp.bankMasked }}</strong></div>
              <div><span>Emergency Contact</span><strong>{{ emp.emergencyContact }}</strong></div>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title">Employment History & Lifecycle</h3>
            <app-activity-timeline [items]="timeline()" />
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Employee Documents</h3>
          <app-file-upload
            label="Upload KYC / Appointment Letter / Experience Certificate"
            (filePicked)="onDocPicked($event)"
          />
        </div>
      </div>
    } @else {
      <div class="card">
        <p>Employee record not found.</p>
      </div>
    }
  `,
  styles: [
    `
      .detail-stack {
        display: grid;
        gap: 1rem;
      }
      .kv-grid {
        display: grid;
        gap: 0.55rem;
        font-size: 0.87rem;
      }
      .kv-grid > div {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        padding-bottom: 0.45rem;
        border-bottom: 1px solid #f1f5f9;
      }
      .kv-grid span {
        color: #64748b;
      }
    `,
  ],
})
export class EmployeeDetailPage {
  private readonly store = inject(HrWorkspaceStore);
  private readonly toast = inject(ToastService);

  readonly id = input.required<string>();

  readonly employee = computed(() => {
    const numId = Number(this.id());
    return this.store.employees().find((e) => e.id === numId) ?? null;
  });

  readonly timeline = computed<TimelineEntry[]>(() => {
    const emp = this.employee();
    if (!emp) return [];
    const custom = this.store
      .employeeHistory()
      .filter((h) => h.employeeId === emp.id)
      .map((h) => ({
        title: h.eventType.replace(/_/g, ' '),
        date: h.effectiveDate,
        actor: h.actor,
        detail: h.summary,
      }));
    return [
      ...custom,
      {
        title: 'JOINED ORGANIZATION',
        date: emp.joiningDate,
        actor: 'HR Onboarding',
        detail: `Joined ${emp.branchName} as ${emp.designation}`,
      },
    ];
  });

  onDocPicked(file: File): void {
    this.toast.success('Document queued', `${file.name} attached to employee dossier.`);
  }
}
