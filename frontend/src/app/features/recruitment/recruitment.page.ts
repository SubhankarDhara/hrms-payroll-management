import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CandidateApplication, CandidateStage, EmploymentType, JobPosting } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

const PIPELINE: CandidateStage[] = [
  'APPLIED', 'SCREENING', 'INTERVIEW', 'TECHNICAL_ROUND', 'HR_ROUND', 'SELECTED', 'OFFER_RELEASED', 'JOINED',
];

@Component({
  selector: 'app-recruitment-page',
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
        <h1>Recruitment &amp; Applicant Tracking (ATS)</h1>
        <p>Manage job requisitions and track candidates through screening, technical, HR, and offer stages.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="ats-candidates" [rows]="store.candidates()" />
        <button type="button" class="btn-secondary" (click)="openAddCandidate()">+ Add Candidate</button>
        <button type="button" class="btn-primary" (click)="openAddJob()">+ New Job Posting</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="stack">
      <app-dynamic-data-table title="Open Job Postings" [rows]="store.jobs()" [columns]="jobColumns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            <app-action-icon icon="edit" label="Edit Job" tone="edit" (pressed)="openEditJob(row)" />
            <app-action-icon icon="delete" label="Delete Job" tone="danger" (pressed)="deleteTarget.set({ kind: 'job', id: row.id, label: row.title })" />
          </div>
        </ng-template>
      </app-dynamic-data-table>

      <app-dynamic-data-table title="Candidate Pipeline" [rows]="store.candidates()" [columns]="candidateColumns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            <app-action-icon
              icon="advance"
              label="Advance Stage"
              tone="primary"
              [disabled]="row.stage === 'JOINED' || row.stage === 'REJECTED'"
              (pressed)="advance(row)"
            />
            <app-action-icon icon="edit" label="Edit Candidate" tone="edit" (pressed)="openEditCandidate(row)" />
            <app-action-icon icon="delete" label="Delete Candidate" tone="danger" (pressed)="deleteTarget.set({ kind: 'candidate', id: row.id, label: row.candidateName })" />
          </div>
        </ng-template>
      </app-dynamic-data-table>
    </div>

    <app-form-modal [open]="jobModalOpen()" [title]="editingJobId() ? 'Edit Job Posting' : 'New Job Requisition'" (closed)="jobModalOpen.set(false)">
      <form [formGroup]="jobForm" (ngSubmit)="saveJob()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Requisition Code</label><input type="text" formControlName="code" /></div>
          <div class="form-field"><label>Job Title</label><input type="text" formControlName="title" /></div>
          <div class="form-field"><label>Department</label><input type="text" formControlName="department" /></div>
          <div class="form-field"><label>Location</label><input type="text" formControlName="location" /></div>
          <div class="form-field"><label>Openings</label><input type="number" formControlName="openings" /></div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option value="OPEN">Open</option>
              <option value="PAUSED">Paused</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="jobModalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save Job</button>
        </div>
      </form>
    </app-form-modal>

    <app-form-modal [open]="candidateModalOpen()" [title]="editingCandidateId() ? 'Edit Candidate' : 'Add Candidate'" (closed)="candidateModalOpen.set(false)">
      <form [formGroup]="candidateForm" (ngSubmit)="saveCandidate()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Candidate Name</label><input type="text" formControlName="candidateName" /></div>
          <div class="form-field"><label>Email</label><input type="email" formControlName="email" /></div>
          <div class="form-field"><label>Phone</label><input type="text" formControlName="phone" /></div>
          <div class="form-field"><label>Applied Role</label><input type="text" formControlName="jobTitle" /></div>
          <div class="form-field"><label>Experience (Years)</label><input type="number" formControlName="experienceYears" /></div>
          <div class="form-field"><label>Expected CTC (INR)</label><input type="number" formControlName="expectedCtc" /></div>
          <div class="form-field"><label>Interviewer</label><input type="text" formControlName="interviewer" /></div>
          <div class="form-field">
            <label>Pipeline Stage</label>
            <select formControlName="stage">
              <option value="APPLIED">Applied</option>
              <option value="SCREENING">Screening</option>
              <option value="INTERVIEW">Interview</option>
              <option value="TECHNICAL_ROUND">Technical Round</option>
              <option value="HR_ROUND">HR Round</option>
              <option value="SELECTED">Selected</option>
              <option value="OFFER_RELEASED">Offer Released</option>
              <option value="JOINED">Joined</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="candidateModalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save Candidate</button>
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
export class RecruitmentPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly jobModalOpen = signal(false);
  readonly editingJobId = signal<number | null>(null);
  readonly candidateModalOpen = signal(false);
  readonly editingCandidateId = signal<number | null>(null);
  readonly deleteTarget = signal<{ kind: 'job' | 'candidate'; id: number; label: string } | null>(null);

  readonly jobForm = this.fb.nonNullable.group({
    code: ['', Validators.required],
    title: ['', Validators.required],
    department: ['Engineering', Validators.required],
    location: ['Bengaluru', Validators.required],
    openings: [1, [Validators.required, Validators.min(1)]],
    status: ['OPEN' as JobPosting['status']],
  });

  readonly candidateForm = this.fb.nonNullable.group({
    candidateName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    jobTitle: ['Staff Java / Spring Boot Engineer', Validators.required],
    experienceYears: [3, [Validators.required, Validators.min(0)]],
    expectedCtc: [1800000, [Validators.required, Validators.min(100000)]],
    interviewer: ['Karthik Reddy', Validators.required],
    stage: ['APPLIED' as CandidateStage],
  });

  readonly jobColumns: TableColumn<JobPosting>[] = [
    { key: 'code', label: 'Req Code' },
    { key: 'title', label: 'Role' },
    { key: 'department', label: 'Department' },
    { key: 'location', label: 'Location' },
    { key: 'openings', label: 'Openings', align: 'right' },
    { key: 'applicantsCount', label: 'Applicants', align: 'right' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  readonly candidateColumns: TableColumn<CandidateApplication>[] = [
    { key: 'candidateName', label: 'Candidate' },
    { key: 'jobTitle', label: 'Applied Role' },
    { key: 'experienceYears', label: 'Exp (Yrs)', align: 'right' },
    { key: 'expectedCtc', label: 'Expected CTC', type: 'currency', align: 'right' },
    { key: 'interviewer', label: 'Interviewer' },
    { key: 'stage', label: 'Pipeline Stage', type: 'badge' },
  ];

  openAddJob(): void {
    this.editingJobId.set(null);
    this.jobForm.reset({ code: '', title: '', department: 'Engineering', location: 'Bengaluru', openings: 1, status: 'OPEN' });
    this.jobModalOpen.set(true);
  }

  openEditJob(row: JobPosting): void {
    this.editingJobId.set(row.id);
    this.jobForm.patchValue(row);
    this.jobModalOpen.set(true);
  }

  saveJob(): void {
    if (this.jobForm.invalid) {
      this.jobForm.markAllAsTouched();
      return;
    }
    const v = this.jobForm.getRawValue();
    const id = this.editingJobId();
    if (id) {
      this.store.updateJobPosting(id, v);
      this.toast.success('Job updated', v.title);
    } else {
      this.store.addJobPosting({ ...v, employmentType: 'FULL_TIME' as EmploymentType });
      this.toast.success('Job posted', v.title);
    }
    this.jobModalOpen.set(false);
  }

  openAddCandidate(): void {
    this.editingCandidateId.set(null);
    this.candidateForm.reset({
      candidateName: '',
      email: '',
      phone: '',
      jobTitle: this.store.jobs()[0]?.title ?? 'Software Engineer',
      experienceYears: 4,
      expectedCtc: 1800000,
      interviewer: 'Karthik Reddy',
      stage: 'APPLIED',
    });
    this.candidateModalOpen.set(true);
  }

  openEditCandidate(row: CandidateApplication): void {
    this.editingCandidateId.set(row.id);
    this.candidateForm.patchValue(row);
    this.candidateModalOpen.set(true);
  }

  saveCandidate(): void {
    if (this.candidateForm.invalid) {
      this.candidateForm.markAllAsTouched();
      return;
    }
    const v = this.candidateForm.getRawValue();
    const id = this.editingCandidateId();
    if (id) {
      this.store.updateCandidate(id, v);
      this.toast.success('Candidate updated', v.candidateName);
    } else {
      this.store.addCandidate({
        ...v,
        jobId: 1,
        currentCtc: 1400000,
        rating: null,
        appliedDate: '2026-12-02',
      });
      this.toast.success('Candidate added', v.candidateName);
    }
    this.candidateModalOpen.set(false);
  }

  advance(candidate: CandidateApplication): void {
    const idx = PIPELINE.indexOf(candidate.stage);
    if (idx >= 0 && idx < PIPELINE.length - 1) {
      const next = PIPELINE[idx + 1];
      this.store.advanceCandidateStage(candidate.id, next);
      this.toast.success('Stage updated', `${candidate.candidateName} moved to ${next.replace(/_/g, ' ')}`);
    }
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    if (t.kind === 'job') this.store.deleteJobPosting(t.id);
    else this.store.deleteCandidate(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.label} removed.`);
  }
}
