import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TenantUserAccount } from '../../core/models/hr.model';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { ToastService } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { ExportMenuComponent } from '../../shared/components/export-menu.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { FormModalComponent } from '../../shared/dialogs/form-modal.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

@Component({
  selector: 'app-users-roles-page',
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
        <h1>Users, Roles &amp; RBAC Permissions</h1>
        <p>Manage tenant login accounts and role-based permission entitlements.</p>
      </div>
      <div class="page-actions">
        <app-export-menu filename="tenant-users" [rows]="store.tenantUsers()" />
        <button type="button" class="btn-primary" (click)="openAdd()">+ Invite User</button>
      </div>
    </div>

    <app-workspace-notice />

    <div class="stack">
      <app-dynamic-data-table title="Tenant User Accounts" [rows]="store.tenantUsers()" [columns]="userColumns">
        <ng-template #actions let-row>
          <div class="inline-actions">
            <app-action-icon icon="edit" label="Edit User" tone="edit" (pressed)="openEdit(row)" />
            <app-action-icon icon="delete" label="Delete User" tone="danger" (pressed)="deleteTarget.set(row)" />
          </div>
        </ng-template>
      </app-dynamic-data-table>

      <div class="card">
        <h3 class="card-title">Role &amp; Permission Matrix</h3>
        <div class="role-grid">
          @for (role of store.roles(); track role.id) {
            <div class="role-card">
              <div class="role-top">
                <strong>{{ role.name }}</strong>
                <span class="role-code">{{ role.code }}</span>
              </div>
              <p>{{ role.description }}</p>
              <div class="perm-tags">
                @for (p of role.permissions; track p) {
                  <span class="perm-chip">{{ p }}</span>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>

    <app-form-modal [open]="modalOpen()" [title]="editingId() ? 'Edit User Account' : 'Invite Tenant User'" (closed)="modalOpen.set(false)">
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <div class="form-field"><label>Full Name</label><input type="text" formControlName="fullName" /></div>
          <div class="form-field"><label>Work Email</label><input type="email" formControlName="email" /></div>
          <div class="form-field">
            <label>Role</label>
            <select formControlName="roleCode">
              @for (r of store.roles(); track r.code) {
                <option [value]="r.code">{{ r.name }}</option>
              }
            </select>
          </div>
          <div class="form-field"><label>Company Scope</label><input type="text" formControlName="companyName" /></div>
          <div class="form-field">
            <label>Status</label>
            <select formControlName="status">
              <option value="ACTIVE">Active</option>
              <option value="INVITED">Invited</option>
              <option value="LOCKED">Locked</option>
            </select>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn-primary">Save User</button>
        </div>
      </form>
    </app-form-modal>

    <app-confirmation-dialog
      [open]="!!deleteTarget()"
      title="Delete User Account?"
      [message]="deleteTarget() ? 'Remove user ' + deleteTarget()!.fullName + ' (' + deleteTarget()!.email + ')?' : ''"
      confirmLabel="Yes, Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `,
  styles: [
    `
      .stack { display: grid; gap: 1rem; }
      .role-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.75rem; }
      .role-card { border: 1px solid #e5e7eb; border-radius: 10px; padding: 0.8rem; }
      .role-top { display: flex; justify-content: space-between; align-items: center; gap: 0.4rem; }
      .role-code { font-size: 0.66rem; font-weight: 700; background: #eef2ff; color: #4338ca; padding: 0.14rem 0.45rem; border-radius: 999px; }
      .role-card p { font-size: 0.76rem; color: #4b5563; margin: 0.35rem 0 0.6rem; }
      .perm-tags { display: flex; flex-wrap: wrap; gap: 0.3rem; }
      .perm-chip { font-size: 0.66rem; background: #f3f4f6; color: #374151; padding: 0.12rem 0.42rem; border-radius: 6px; font-weight: 600; }
      .modal-actions { margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem; }
    `,
  ],
})
export class UsersRolesPage {
  readonly store = inject(HrWorkspaceStore);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<TenantUserAccount | null>(null);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    roleCode: ['EMPLOYEE', Validators.required],
    companyName: ['Acme Technologies India Pvt Ltd', Validators.required],
    status: ['INVITED' as TenantUserAccount['status']],
  });

  readonly userColumns: TableColumn<TenantUserAccount>[] = [
    { key: 'fullName', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'roleCode', label: 'Role', type: 'badge' },
    { key: 'companyName', label: 'Company Scope' },
    { key: 'lastLogin', label: 'Last Login' },
    { key: 'status', label: 'Status', type: 'badge' },
  ];

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ fullName: '', email: '', roleCode: 'EMPLOYEE', companyName: 'Acme Technologies India Pvt Ltd', status: 'INVITED' });
    this.modalOpen.set(true);
  }

  openEdit(row: TenantUserAccount): void {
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
      this.store.updateUser(id, v);
      this.toast.success('User updated', v.fullName);
    } else {
      this.store.addUser({ ...v, mfaEnabled: false, lastLogin: 'Never' });
      this.toast.success('User invited', v.email);
    }
    this.modalOpen.set(false);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.store.deleteUser(t.id);
    this.deleteTarget.set(null);
    this.toast.success('Deleted', `${t.fullName} removed.`);
  }
}
