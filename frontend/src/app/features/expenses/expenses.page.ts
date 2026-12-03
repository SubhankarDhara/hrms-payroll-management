import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ExpenseClaim } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { FileUploadComponent } from '../../shared/components/file-upload.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-expenses-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DynamicDataTableComponent,
    FileUploadComponent,
    WorkspaceNoticeComponent,
    ExportMenuComponent,
    FormModalComponent,
    ConfirmationDialogComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Expense &amp; Reimbursement</h1>
        <p>Multi-stage expense claim submission, receipt attachment, manager approval, and finance payout.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="expense-claims" [rows]="store.expenseClaims()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Submit Expense</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table title="Expense Claims" [rows]="store.expenseClaims()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          @if (row.status === 'SUBMITTED') {
            <app-action-icon icon="approve" label="Approve Expense" tone="primary" (pressed)="decide(row, 'MANAGER_APPROVED')" />
          }
          @if (row.status === 'MANAGER_APPROVED') {
            <app-action-icon icon="pay" label="Mark Paid" tone="success" (pressed)="decide(row, 'PAID')" />
          }
          <app-action-icon icon="edit" label="Edit Expense" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Expense" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Expense Claim' : 'Submit Expense Claim'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Employee</label><input type="text" formControlName="employeeName" /></div>
          <div class="form-field">
            <label>Category</label>
            <select formControlName="category">
              <option value="Travel & Lodging">Travel &amp; Lodging</option>
              <option value="Internet & WFH">Internet &amp; WFH</option>
              <option value="Client Meal">Client Meal</option>
              <option value="Team Engagement">Team Engagement</option>
              <option value="Software & Learning">Software &amp; Learning</option>
            </select>
          </div>
          <div class="form-field"><label>Description</label><input type="text" formControlName="title" /></div>
          <div class="form-field"><label>Date</label><input type="date" formControlName="expenseDate" /></div>
          <div class="form-field"><label>Amount (INR)</label><input type="number" formControlName="amount" /></div>
        </div>
        <div class="mt">
          <app-file-upload label="Attach GST Bill / Receipt" (filePicked)="receiptName.set($event.name)" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">{{ editingId() ? 'Save Changes' : 'Submit Claim' }}</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Expense Claim?"
      [message]="deleteTarget() ? 'Remove expense claim: ' + deleteTarget()!.title + '?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .mt { margin-top: 0.75rem; }
      .modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }
    `,
  ],
})
export class ExpensesPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<ExpenseClaim | null>(null);
  readonly receiptName = signal('receipt_upload.pdf');

  readonly form = this.fb.nonNullable.group({
    employeeName: ['Aarav Sharma', Validators.required],
    category: ['Travel & Lodging', Validators.required],
    title: ['', Validators.required],
    expenseDate: ['2026-12-02', Validators.required],
    amount: [1500, [Validators.required, Validators.min(1)]],
  });

  readonly columns: TableColumn<ExpenseClaim>[] = [
    { key: 'employeeName', label: 'Employee' },
    { key: 'category', label: 'Category' },
    { key: 'title', label: 'Title' },
    { key: 'expenseDate', label: 'Date' },
    { key: 'amount', label: 'Amount', type: 'currency', align: 'right' },
    { key: 'receiptName', label: 'Receipt' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ employeeName: 'Aarav Sharma', category: 'Travel & Lodging', title: '', expenseDate: '2026-12-02', amount: 1500 });
    this.modalOpen.set(true);
  }

  openEdit(row: ExpenseClaim): void {
    this.editingId.set(row.id);
    this.form.patchValue(row);
    this.receiptName.set(row.receiptName);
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
      this.store.updateExpense(id, { ...v, receiptName: this.receiptName() });
      this.toast.success('Expense updated', v.title);
    } else {
      this.store.submitExpense({ ...v, receiptName: this.receiptName() });
      this.toast.success('Expense submitted', `${v.title} queued for approval.`);
    }
    this.modalOpen.set(false);
  }

  decide(row: ExpenseClaim, next: ExpenseClaim['status']): void {
    this.store.decideExpense(row.id, next);
    this.toast.success('Expense updated', `${row.title} → ${next.replace(/_/g, ' ')}`);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteExpense(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.title} deleted.`);
  }
}
