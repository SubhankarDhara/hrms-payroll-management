import { Component, OnInit, inject, signal } from '@angular/core';
import { AuditLogSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

const DEMO_LOGS: AuditLogSummary[] = [
  { id: 1, tenantId: 101, userId: 1, action: 'TENANT_APPROVED', entityName: 'Tenant', entityId: '101', details: 'Changed status to ACTIVE', createdAt: '2026-10-06T09:10:00Z' },
  { id: 2, tenantId: 102, userId: 12, action: 'TENANT_REGISTERED', entityName: 'Tenant', entityId: '102', details: 'Registered tenant FINPULSE on plan GROWTH', createdAt: '2026-11-24T11:15:00Z' },
  { id: 3, tenantId: 103, userId: 15, action: 'TENANT_REGISTERED', entityName: 'Tenant', entityId: '103', details: 'Registered tenant ZENITH on plan BUSINESS', createdAt: '2026-11-30T09:00:00Z' },
  { id: 4, tenantId: 104, userId: 8, action: 'MFA_ENABLED', entityName: 'User', entityId: '8', details: 'TOTP MFA verified for admin user', createdAt: '2026-11-29T10:05:00Z' },
  { id: 5, tenantId: 105, userId: 1, action: 'TENANT_SUSPENDED', entityName: 'Tenant', entityId: '105', details: 'Changed status to SUSPENDED', createdAt: '2026-11-28T16:40:00Z' },
  { id: 6, tenantId: 101, userId: 3, action: 'PASSWORD_RESET_COMPLETED', entityName: 'User', entityId: '3', details: 'Password reset completed via token', createdAt: '2026-12-01T07:20:00Z' },
];

@Component({
  selector: 'app-super-admin-audit-logs-page',
  standalone: true,
  imports: [DynamicDataTableComponent, PaginationComponent, WorkspaceNoticeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Platform Audit Logs</h1>
        <p>Immutable security and tenant lifecycle audit trail across the SaaS platform.</p>
      </div>
      <button type="button" class="btn-secondary" (click)="load()">Refresh</button>
    </div>

    @if (offlineFallback()) {
      <app-workspace-notice
        tag="Demo Preview"
        message="Backend API is unreachable on port 8010; showing sample platform audit log records."
      />
    }

    <app-dynamic-data-table
      [rows]="logs()"
      [columns]="columns"
      [loading]="loading()"
      searchPlaceholder="Filter loaded audit logs..."
    />

    <app-pagination
      [page]="page()"
      [totalPages]="totalPages()"
      [totalElements]="totalElements()"
      (pageChange)="onPageChange($event)"
    />
  `,
})
export class SuperAdminAuditLogsPage implements OnInit {
  private readonly saasApi = inject(SaasApiService);

  readonly loading = signal(false);
  readonly offlineFallback = signal(false);
  readonly logs = signal<AuditLogSummary[]>([]);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);

  readonly columns: TableColumn<AuditLogSummary>[] = [
    { key: 'id', label: 'ID' },
    { key: 'tenantId', label: 'Tenant ID' },
    { key: 'userId', label: 'User ID' },
    { key: 'action', label: 'Action', type: 'badge' },
    { key: 'entityName', label: 'Entity' },
    { key: 'details', label: 'Details' },
    { key: 'createdAt', label: 'Timestamp', type: 'date' },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.offlineFallback.set(false);
    this.saasApi.listAuditLogs(this.page(), 20).subscribe({
      next: (res) => {
        this.logs.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.offlineFallback.set(true);
        this.logs.set(DEMO_LOGS);
        this.totalPages.set(1);
        this.totalElements.set(DEMO_LOGS.length);
        this.loading.set(false);
      },
    });
  }

  onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.load();
  }
}
