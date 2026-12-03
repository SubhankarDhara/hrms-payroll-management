import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse } from '../models/api.model';
import {
  AuditLogSummary,
  CurrentSubscriptionSummary,
  PlanSummary,
  PlatformDashboardSummary,
  TenantStatus,
  TenantSummary,
} from '../models/saas.model';

@Injectable({ providedIn: 'root' })
export class SaasApiService {
  private readonly http = inject(HttpClient);

  getPlans(): Observable<PlanSummary[]> {
    return this.http
      .get<ApiResponse<PlanSummary[]>>('/api/v1/subscriptions/plans')
      .pipe(map((res) => res.data));
  }

  getCurrentSubscription(): Observable<CurrentSubscriptionSummary> {
    return this.http
      .get<ApiResponse<CurrentSubscriptionSummary>>('/api/v1/subscriptions/current')
      .pipe(map((res) => res.data));
  }

  getPlatformDashboard(): Observable<PlatformDashboardSummary> {
    return this.http
      .get<ApiResponse<PlatformDashboardSummary>>('/api/v1/super-admin/dashboard')
      .pipe(map((res) => res.data));
  }

  listTenants(
    status?: TenantStatus | '',
    page = 0,
    size = 10,
  ): Observable<PageResponse<TenantSummary>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) {
      params = params.set('status', status);
    }
    return this.http
      .get<ApiResponse<PageResponse<TenantSummary>>>('/api/v1/super-admin/tenants', { params })
      .pipe(map((res) => res.data));
  }

  approveTenant(id: number): Observable<TenantSummary> {
    return this.http
      .post<ApiResponse<TenantSummary>>(`/api/v1/super-admin/tenants/${id}/approve`, {})
      .pipe(map((res) => res.data));
  }

  suspendTenant(id: number): Observable<TenantSummary> {
    return this.http
      .post<ApiResponse<TenantSummary>>(`/api/v1/super-admin/tenants/${id}/suspend`, {})
      .pipe(map((res) => res.data));
  }

  activateTenant(id: number): Observable<TenantSummary> {
    return this.http
      .post<ApiResponse<TenantSummary>>(`/api/v1/super-admin/tenants/${id}/activate`, {})
      .pipe(map((res) => res.data));
  }

  listAuditLogs(page = 0, size = 20): Observable<PageResponse<AuditLogSummary>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http
      .get<ApiResponse<PageResponse<AuditLogSummary>>>('/api/v1/super-admin/audit-logs', { params })
      .pipe(map((res) => res.data));
  }
}
