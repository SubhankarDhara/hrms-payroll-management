import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TrainingProgram } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-training-page',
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
        <h1>Training &amp; Development</h1>
        <p>Manage compliance workshops, upskilling programs, enrollments, and completion metrics.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="training-programs" [rows]="store.trainings()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Add Program</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table title="Training Programs" [rows]="store.trainings()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          <app-action-icon icon="edit" label="Edit Program" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Program" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Training Program' : 'Add Training Program'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Title</label><input type="text" formControlName="title" /></div>
          <div class="form-field"><label>Category</label><input type="text" formControlName="category" /></div>
          <div class="form-field"><label>Instructor</label><input type="text" formControlName="instructor" /></div>
          <div class="form-field"><label>Schedule Date</label><input type="date" formControlName="scheduleDate" /></div>
          <div class="form-field"><label>Duration (Hours)</label><input type="number" formControlName="durationHours" /></div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option value="UPCOMING">Upcoming</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Training Program?"
      [message]="deleteTarget() ? 'Remove program ' + deleteTarget()!.title + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [`.modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }`],
})
export class TrainingPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<TrainingProgram | null>(null);

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    category: ['Engineering', Validators.required],
    instructor: ['', Validators.required],
    scheduleDate: ['2026-12-20', Validators.required],
    durationHours: [2, [Validators.required, Validators.min(1)]],
    status: ['UPCOMING' as TrainingProgram['status']],
  });

  readonly columns: TableColumn<TrainingProgram>[] = [
    { key: 'title', label: 'Program' },
    { key: 'category', label: 'Category' },
    { key: 'instructor', label: 'Instructor' },
    { key: 'scheduleDate', label: 'Schedule' },
    { key: 'durationHours', label: 'Hours', align: 'right' },
    { key: 'enrolledCount', label: 'Enrolled', align: 'right' },
    { key: 'completionRate', label: 'Completion %', align: 'right' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ title: '', category: 'Engineering', instructor: '', scheduleDate: '2026-12-20', durationHours: 2, status: 'UPCOMING' });
    this.modalOpen.set(true);
  }

  openEdit(row: TrainingProgram): void {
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
      this.store.updateTraining(id, v);
      this.toast.success('Training updated', v.title);
    } else {
      this.store.addTraining({ ...v, enrolledCount: 15, completionRate: 0 });
      this.toast.success('Training added', v.title);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteTraining(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.title} deleted.`);
  }
}
