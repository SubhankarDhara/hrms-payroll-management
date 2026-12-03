import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuditLogSummary, PlatformDashboardSummary, TenantSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import {
  AreaTrendChartComponent,
  ChartPoint,
  DonutChartComponent,
  DonutSlice,
} from '../../shared/components/charts.component';
import { DashboardStatCardComponent } from '../../shared/components/dashboard-stat-card.component';
import { WorkspaceNoticeComponent } from '../../shared/components/workspace-notice.component';
import { DynamicDataTableComponent, TableColumn } from '../../shared/reusable-tables/dynamic-data-table.component';

const DEMO_TENANTS: TenantSummary[] = [
  { id: 101, code: 'ACME', name: 'Acme Technologies India Pvt Ltd', status: 'ACTIVE', primaryEmail: 'admin@acme.in', primaryPhone: '+91 98450 11223', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-10-05T08:30:00Z' },
  { id: 102, code: 'FINPULSE', name: 'FinPulse Capital Advisory', status: 'TRIAL', primaryEmail: 'hr@finpulse.in', primaryPhone: '+91 98201 44556', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-11-24T11:15:00Z' },
  { id: 103, code: 'ZENITH', name: 'Zenith Retail & Logistics LLP', status: 'PENDING_APPROVAL', primaryEmail: 'ops@zenithretail.in', primaryPhone: '+91 99081 77889', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-11-30T09:00:00Z' },
  { id: 104, code: 'NIMBUS', name: 'Nimbus Cloud Studios', status: 'ACTIVE', primaryEmail: 'people@nimbus.io', primaryPhone: '+91 97654 22334', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-09-12T06:45:00Z' },
  { id: 105, code: 'ORBIT', name: 'Orbit Manufacturing Co', status: 'SUSPENDED', primaryEmail: 'accounts@orbitmfg.in', primaryPhone: '+91 98112 66778', countryCode: 'IN', timezone: 'Asia/Kolkata', platformTenant: false, createdAt: '2026-08-19T14:20:00Z' },
];

const DEMO_LOGS: AuditLogSummary[] = [
  { id: 1, tenantId: 101, userId: 1, action: 'TENANT_APPROVED', entityName: 'Tenant', entityId: '101', details: 'Changed status to ACTIVE', createdAt: '2026-10-06T09:10:00Z' },
  { id: 2, tenantId: 102, userId: 12, action: 'TENANT_REGISTERED', entityName: 'Tenant', entityId: '102', details: 'Registered tenant FINPULSE on plan GROWTH', createdAt: '2026-11-24T11:15:00Z' },
  { id: 3, tenantId: 105, userId: 1, action: 'TENANT_SUSPENDED', entityName: 'Tenant', entityId: '105', details: 'Changed status to SUSPENDED', createdAt: '2026-11-28T16:40:00Z' },
  { id: 4, tenantId: 104, userId: 8, action: 'MFA_ENABLED', entityName: 'User', entityId: '8', details: 'TOTP MFA verified for admin user', createdAt: '2026-11-29T10:05:00Z' },
];

@Component({
  selector: 'app-super-admin-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    DashboardStatCardComponent,
    DynamicDataTableComponent,
    WorkspaceNoticeComponent,
    AreaTrendChartComponent,
    DonutChartComponent,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1>SaaS Platform Overview 👋</h1>
        <p>Multi-tenant governance, subscription health, and platform audit telemetry.</p>
      </div>
      <div class="page-actions">
        <a routerLink="/super-admin/tenants" class="btn-primary">Manage Tenants</a>
        <button type="button" class="btn-secondary" (click)="load()">Refresh</button>
      </div>
    </div>

    @if (offlineFallback()) {
      <app-workspace-notice
        tag="Demo Preview"
        message="Backend API is unreachable on port 8010; showing sample tenant and audit log data."
      />
    }

    <div class="kpi-grid">
      <app-dashboard-stat-card label="Total Tenants" [value]="summary().totalTenants" hint="▲ 18% growth" accent="indigo" />
      <app-dashboard-stat-card label="Active Workspaces" [value]="summary().activeTenants" hint="▲ Verified tenants" accent="emerald" />
      <app-dashboard-stat-card label="Active Trials" [value]="summary().trialTenants" hint="14-day active trials" accent="blue" />
      <app-dashboard-stat-card label="Pending Approval" [value]="summary().pendingTenants" hint="Awaiting KYC signoff" accent="amber" />
      <app-dashboard-stat-card label="Suspended" [value]="summary().suspendedTenants" hint="▼ Needs review" [trendDown]="summary().suspendedTenants > 0" accent="rose" />
    </div>

    <div class="grid-2 mb">
      <app-area-trend-chart title="Tenant Onboarding Growth" [data]="tenantGrowth()" />
      <app-donut-chart
        title="Tenant Status Distribution"
        [centerLabel]="summary().totalTenants + ' Orgs'"
        [slices]="statusSlices()"
      />
    </div>

    <div class="grid-2">
      <app-dynamic-data-table
        title="Recent Tenant Workspaces"
        [rows]="recentTenants()"
        [columns]="tenantColumns"
        [searchable]="false"
        [loading]="loading()"
      />

      <app-dynamic-data-table
        title="Latest Platform Audit Events"
        [rows]="recentLogs()"
        [columns]="logColumns"
        [searchable]="false"
        [loading]="loading()"
      />
    </div>
  `,
  styles: [`.mb { margin-bottom: 0.9rem; }`],
})
export class SuperAdminDashboardPage implements OnInit {
  private readonly saasApi = inject(SaasApiService);

  readonly loading = signal(false);
  readonly offlineFallback = signal(false);
  readonly summary = signal<PlatformDashboardSummary>({
    totalTenants: 0,
    activeTenants: 0,
    trialTenants: 0,
    suspendedTenants: 0,
    pendingTenants: 0,
  });
  readonly recentTenants = signal<TenantSummary[]>([]);
  readonly recentLogs = signal<AuditLogSummary[]>([]);

  readonly tenantGrowth: () => ChartPoint[] = () => [
    { label: 'Jul', value: 2 },
    { label: 'Aug', value: 3 },
    { label: 'Sep', value: 4 },
    { label: 'Oct', value: 6 },
    { label: 'Nov', value: 8 },
    { label: 'Dec', value: Math.max(5, this.summary().totalTenants) },
  ];

  readonly statusSlices = computed<DonutSlice[]>(() => {
    const s = this.summary();
    return [
      { label: 'Active', value: Math.max(1, s.activeTenants), color: '#14a38b' },
      { label: 'Trial', value: Math.max(1, s.trialTenants), color: '#0284c7' },
      { label: 'Pending', value: Math.max(0, s.pendingTenants), color: '#f97316' },
      { label: 'Suspended', value: Math.max(0, s.suspendedTenants), color: '#e11d48' },
    ];
  });

  readonly tenantColumns: TableColumn<TenantSummary>[] = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Organization' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'createdAt', label: 'Created', type: 'date' },
  ];

  readonly logColumns: TableColumn<AuditLogSummary>[] = [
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
    this.saasApi.getPlatformDashboard().subscribe({
      next: (data) => this.summary.set(data),
      error: () => {
        this.offlineFallback.set(true);
        this.summary.set({
          totalTenants: 5,
          activeTenants: 2,
          trialTenants: 1,
          pendingTenants: 1,
          suspendedTenants: 1,
        });
      },
    });

    this.saasApi.listTenants('', 0, 5).subscribe({
      next: (page) => {
        this.recentTenants.set(page.content);
        this.loading.set(false);
      },
      error: () => {
        this.recentTenants.set(DEMO_TENANTS);
        this.loading.set(false);
      },
    });

    this.saasApi.listAuditLogs(0, 5).subscribe({
      next: (page) => this.recentLogs.set(page.content),
      error: () => this.recentLogs.set(DEMO_LOGS),
    });
  }
}
