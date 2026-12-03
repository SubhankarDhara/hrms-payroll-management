import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TenantStatus, TenantSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import { ToastService, extractApiError } from '../../core/services/toast.service';
import { ActionIconButtonComponent } from '../../shared/components/action-icon-button.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

const DEMO_TENANTS: TenantSummary[] = [
  { id: 1, code: 'PLATFORM', name: 'HRMS SaaS Platform', status: 'ACTIVE', primaryEmail: 'superadmin@hrms.local', primaryPhone: null, countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: true, createdAt: '2026-09-01T00:00:00Z' },
  { id: 101, code: 'ACME', name: 'Acme Technologies India Pvt Ltd', status: 'ACTIVE', primaryEmail: 'admin@acme.in', primaryPhone: '+91 98450 11223', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-10-05T08:30:00Z' },
  { id: 102, code: 'FINPULSE', name: 'FinPulse Capital Advisory', status: 'TRIAL', primaryEmail: 'hr@finpulse.in', primaryPhone: '+91 98201 44556', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-11-24T11:15:00Z' },
  { id: 103, code: 'ZENITH', name: 'Zenith Retail & Logistics LLP', status: 'PENDING_APPROVAL', primaryEmail: 'ops@zenithretail.in', primaryPhone: '+91 99081 77889', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-11-30T09:00:00Z' },
  { id: 104, code: 'NIMBUS', name: 'Nimbus Cloud Studios', status: 'ACTIVE', primaryEmail: 'people@nimbus.io', primaryPhone: '+91 97654 22334', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-09-12T06:45:00Z' },
  { id: 105, code: 'ORBIT', name: 'Orbit Manufacturing Co', status: 'SUSPENDED', primaryEmail: 'accounts@orbitmfg.in', primaryPhone: '+91 98112 66778', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-08-19T14:20:00Z' },
];

@Component({
  selector: 'app-super-admin-tenants-page',
  standalone: true,
  imports: [
    FormsModule,
    DynamicDataTableComponent,
    PaginationComponent,
    ConfirmationDialogComponent,
    WorkspaceNoticeComponent,
    ActionIconButtonComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>Tenant Organizations</h1>
        <p>Approve trial workspaces, suspend non-compliant accounts, or reactivate tenants.</p>
      </div>
      <div class="page-actions">
        <select class="status-select" [ngModel]="statusFilter()" (ngModelChange)="onStatusChange($event)">
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="TRIAL">Trial</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
        <button type="button" class="btn-secondary" (click)="load()">Refresh</button>
      </div>
    </div>

    @if (offlineFallback()) {
      <app-workspace-notice
        tag="Demo Preview"
        message="Backend API is unreachable on port 8010; showing sample tenant records."
      />
    }

    <app-dynamic-data-table
      [rows]="tenants()"
      [columns]="columns"
      [loading]="loading()"
      searchPlaceholder="Filter loaded tenants..."
    >
      <ng-template #actions let-row>
        @if (!row.platformTenant) {
          <div class="inline-actions">
            @if (row.status === 'PENDING_APPROVAL' || row.status === 'TRIAL') {
              <app-action-icon icon="approve" label="Approve Tenant" tone="success" (pressed)="askAction(row, 'APPROVE')" />
            }
            @if (row.status === 'SUSPENDED') {
              <app-action-icon icon="activate" label="Activate Tenant" tone="primary" (pressed)="askAction(row, 'ACTIVATE')" />
            } @else {
              <app-action-icon icon="reject" label="Suspend Tenant" tone="danger" (pressed)="askAction(row, 'SUSPEND')" />
            }
          </div>
        } @else {
          <small>Platform Tenant</small>
        }
      </ng-template>
    </app-dynamic-data-table>

    <app-pagination
      [page]="page()"
      [totalPages]="totalPages()"
      [totalElements]="totalElements()"
      (pageChange)="onPageChange($event)"
    />

    <app-confirmation-dialog
      [open]="!!pendingAction()"
      [title]="dialogTitle()"
      [message]="dialogMessage()"
      [danger]="pendingAction()?.type === 'SUSPEND'"
      confirmLabel="Proceed"
      (confirmed)="confirmAction()"
      (cancelled)="pendingAction.set(null)"
    />
  `,
  styles: [
    `
      .status-select {
        padding: 0.5rem 0.75rem;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-size: 0.85rem;
        background: #ffffff;
      }
    `,
  ],
})
export class SuperAdminTenantsPage implements OnInit {
  private readonly saasApi = inject(SaasApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly offlineFallback = signal(false);
  readonly tenants = signal<TenantSummary[]>([]);
  readonly statusFilter = signal<TenantStatus | ''>('');
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);

  readonly pendingAction = signal<{
    tenant: TenantSummary;
    type: 'APPROVE' | 'SUSPEND' | 'ACTIVATE';
  } | null>(null);

  readonly columns: TableColumn<TenantSummary>[] = [
    { key: 'code', label: 'Tenant Code' },
    { key: 'name', label: 'Organization Name' },
    { key: 'primaryEmail', label: 'Primary Email' },
    { key: 'countryCode', label: 'Country' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'createdAt', label: 'Registered', type: 'date' },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.offlineFallback.set(false);
    this.saasApi.listTenants(this.statusFilter(), this.page(), 10).subscribe({
      next: (res) => {
        this.tenants.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.offlineFallback.set(true);
        const filter = this.statusFilter();
        const filtered = filter ? DEMO_TENANTS.filter((t) => t.status === filter) : DEMO_TENANTS;
        this.tenants.set(filtered);
        this.totalPages.set(1);
        this.totalElements.set(filtered.length);
        this.loading.set(false);
      },
    });
  }

  onStatusChange(status: TenantStatus | ''): void {
    this.statusFilter.set(status);
    this.page.set(0);
    this.load();
  }

  onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.load();
  }

  askAction(tenant: TenantSummary, type: 'APPROVE' | 'SUSPEND' | 'ACTIVATE'): void {
    this.pendingAction.set({ tenant, type });
  }

  dialogTitle(): string {
    const act = this.pendingAction();
    if (!act) return '';
    return `${act.type} ${act.tenant.code}?`;
  }

  dialogMessage(): string {
    const act = this.pendingAction();
    if (!act) return '';
    return `Confirm ${act.type.toLowerCase()} action for ${act.tenant.name} (${act.tenant.code}).`;
  }

  confirmAction(): void {
    const act = this.pendingAction();
    if (!act) return;
    const call$ =
      act.type === 'APPROVE'
        ? this.saasApi.approveTenant(act.tenant.id)
        : act.type === 'SUSPEND'
          ? this.saasApi.suspendTenant(act.tenant.id)
          : this.saasApi.activateTenant(act.tenant.id);

    this.pendingAction.set(null);
    call$.subscribe({
      next: () => {
        this.toast.success('Tenant updated', `${act.tenant.code} status updated.`);
        this.load();
      },
      error: (err) => this.toast.error('Update failed', extractApiError(err).message),
    });
  }
}
