export type TenantStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'PENDING_APPROVAL' | 'CANCELLED';

export interface PlanSummary {
  id: number;
  code: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  currency: string;
  employeeLimit: number | null;
  trialDays: number;
  custom: boolean;
}

export interface CurrentSubscriptionSummary {
  subscriptionId: number;
  planCode: string;
  planName: string;
  billingCycle: string;
  status: string;
  startDate: string;
  endDate: string;
  trialEndsAt: string | null;
  autoRenew: boolean;
  employeeLimit: number | null;
}

export interface PlatformDashboardSummary {
  totalTenants: number;
  activeTenants: number;
  trialTenants: number;
  suspendedTenants: number;
  pendingTenants: number;
}

export interface TenantSummary {
  id: number;
  code: string;
  name: string;
  status: TenantStatus;
  primaryEmail: string;
  primaryPhone: string | null;
  countryCode: string | null;
  timezone: string | null;
  platformTenant: boolean;
  createdAt: string;
}

export interface AuditLogSummary {
  id: number;
  tenantId: number | null;
  userId: number | null;
  action: string;
  entityName: string;
  entityId: string;
  details: string;
  createdAt: string;
}
