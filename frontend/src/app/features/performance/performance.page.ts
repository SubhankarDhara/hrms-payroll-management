import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PerformanceGoal } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-performance-page',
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
        <h1>Performance &amp; KPI Management</h1>
        <p>Track review cycles, employee OKRs/KPIs, self-assessments, and manager appraisal ratings.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="performance-reviews" [rows]="store.performanceGoals()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Add Goal / KPI</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table title="FY 2026-27 H2 Goals &amp; Reviews" [rows]="store.performanceGoals()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          <app-action-icon icon="edit" label="Edit Goal" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Goal" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Goal / KPI' : 'Add Goal / KPI'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Employee</label><input type="text" formControlName="employeeName" /></div>
          <div class="form-field"><label>Cycle</label><input type="text" formControlName="cycleName" /></div>
          <div class="form-field"><label>Goal Title</label><input type="text" formControlName="goalTitle" /></div>
          <div class="form-field"><label>Weightage %</label><input type="number" formControlName="weightage" /></div>
          <div class="form-field"><label>Progress %</label><input type="number" formControlName="progressPct" /></div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option value="ON_TRACK">On Track</option>
              <option value="AT_RISK">At Risk</option>
              <option value="REVIEWED">Reviewed</option>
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
      title="Delete Goal?"
      [message]="deleteTarget() ? 'Remove goal for ' + deleteTarget()!.employeeName + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [`.modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }`],
})
export class PerformancePage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<PerformanceGoal | null>(null);

  readonly form = this.fb.nonNullable.group({
    employeeName: ['', Validators.required],
    cycleName: ['FY 2026-27 H2', Validators.required],
    goalTitle: ['', Validators.required],
    weightage: [30, [Validators.required, Validators.min(5)]],
    progressPct: [50, [Validators.required, Validators.min(0), Validators.max(100)]],
    status: ['ON_TRACK' as PerformanceGoal['status']],
  });

  readonly columns: TableColumn<PerformanceGoal>[] = [
    { key: 'employeeName', label: 'Employee' },
    { key: 'cycleName', label: 'Cycle' },
    { key: 'goalTitle', label: 'Goal / KPI' },
    { key: 'weightage', label: 'Weight %', align: 'right' },
    { key: 'progressPct', label: 'Progress %', align: 'right' },
    { key: 'selfRating', label: 'Self', align: 'right' },
    { key: 'managerRating', label: 'Manager', align: 'right' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ employeeName: '', cycleName: 'FY 2026-27 H2', goalTitle: '', weightage: 30, progressPct: 50, status: 'ON_TRACK' });
    this.modalOpen.set(true);
  }

  openEdit(row: PerformanceGoal): void {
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
      this.store.updateGoal(id, v);
      this.toast.success('Goal updated', v.goalTitle);
    } else {
      this.store.addGoal({ ...v, selfRating: null, managerRating: null });
      this.toast.success('Goal added', v.goalTitle);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteGoal(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', 'Performance goal deleted.');
  }
}
