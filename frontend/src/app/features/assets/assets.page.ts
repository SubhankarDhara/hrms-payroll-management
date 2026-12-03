import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AssetItem } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-assets-page',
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
        <h1>IT &amp; Company Asset Management</h1>
        <p>Track laptops, desktops, mobile devices, assignments, returns, and condition audits.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="company-assets" [rows]="store.assets()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Register Asset</button>
      </div>
    </div>

    <app-workspace-notice />

    <app-dynamic-data-table title="Asset Inventory" [rows]="store.assets()" [columns]="columns">
      <ng-template #actions let-row>
        <div class="inline-actions">
          @if (row.status === 'AVAILABLE') {
            <app-action-icon icon="assign" label="Assign Asset" tone="primary" (pressed)="assign(row)" />
          } @else if (row.status === 'ASSIGNED') {
            <app-action-icon icon="return" label="Return Asset" tone="warning" (pressed)="returnAsset(row)" />
          }
          <app-action-icon icon="edit" label="Edit Asset" tone="edit" (pressed)="openEdit(row)" />
          <app-action-icon icon="delete" label="Delete Asset" tone="danger" (pressed)="deleteTarget.set(row)" />
        </div>
      </ng-template>
    </app-dynamic-data-table>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Asset' : 'Register Asset'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Asset Code</label><input type="text" formControlName="assetCode" /></div>
          <div class="form-field"><label>Device Name</label><input type="text" formControlName="name" /></div>
          <div class="form-field">
            <label>Category</label>
            <select formControlName="category">
              <option value="LAPTOP">Laptop</option>
              <option value="DESKTOP">Desktop</option>
              <option value="MOBILE">Mobile</option>
              <option value="ACCESSORY">Accessory</option>
            </select>
          </div>
          <div class="form-field"><label>Serial Number</label><input type="text" formControlName="serialNumber" /></div>
          <div class="form-field">
            <label>Condition</label>
            <select formControlName="condition">
              <option value="EXCELLENT">Excellent</option>
              <option value="GOOD">Good</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="DAMAGED">Damaged</option>
            </select>
          </div>
          <div class="form-field"><label>Assigned To (Optional)</label><input type="text" formControlName="assignedTo" /></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save Asset</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete Asset?"
      [message]="deleteTarget() ? 'Remove asset ' + deleteTarget()!.assetCode + ' (' + deleteTarget()!.name + ')?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [`.modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }`],
})
export class AssetsPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<AssetItem | null>(null);

  readonly form = this.fb.nonNullable.group({
    assetCode: ['', Validators.required],
    name: ['', Validators.required],
    category: ['LAPTOP' as AssetItem['category']],
    serialNumber: ['', Validators.required],
    condition: ['EXCELLENT' as AssetItem['condition']],
    assignedTo: [''],
  });

  readonly columns: TableColumn<AssetItem>[] = [
    { key: 'assetCode', label: 'Asset Code' },
    { key: 'name', label: 'Device / Model' },
    { key: 'category', label: 'Category', type: 'badge' },
    { key: 'serialNumber', label: 'Serial #' },
    { key: 'assignedTo', label: 'Assigned To' },
    { key: 'condition', label: 'Condition', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ assetCode: '', name: '', category: 'LAPTOP', serialNumber: '', condition: 'EXCELLENT', assignedTo: '' });
    this.modalOpen.set(true);
  }

  openEdit(row: AssetItem): void {
    this.editingId.set(row.id);
    this.form.patchValue({
      assetCode: row.assetCode,
      name: row.name,
      category: row.category,
      serialNumber: row.serialNumber,
      condition: row.condition,
      assignedTo: row.assignedTo ?? '',
    });
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const assignee = v.assignedTo.trim() || null;
    const status: AssetItem['status'] = v.condition === 'MAINTENANCE' ? 'MAINTENANCE' : assignee ? 'ASSIGNED' : 'AVAILABLE';
    const id = this.editingId();
    if (id) {
      this.store.updateAsset(id, { ...v, assetCode: v.assetCode.toUpperCase(), assignedTo: assignee, status });
      this.toast.success('Asset updated', v.assetCode);
    } else {
      this.store.addAsset({
        ...v,
        assetCode: v.assetCode.toUpperCase(),
        assignedTo: assignee,
        assignedDate: assignee ? '2026-12-02' : null,
        status,
      });
      this.toast.success('Asset registered', v.assetCode);
    }
    this.modalOpen.set(false);
  }

  assign(row: AssetItem): void {
    this.store.assignOrReturnAsset(row.id, 'Tanvi Joshi');
    this.toast.success('Asset assigned', `${row.assetCode} assigned to Tanvi Joshi.`);
  }

  returnAsset(row: AssetItem): void {
    this.store.assignOrReturnAsset(row.id, null);
    this.toast.info('Asset returned', `${row.assetCode} is now available in inventory.`);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteAsset(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.assetCode} deleted.`);
  }
}
