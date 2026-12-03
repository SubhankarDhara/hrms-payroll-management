import { Component, computed, inject } from '@angular/core';
import { PermissionCodes } from '../../core/constants/permissions';
import { HrWorkspaceStore } from '../../core/services/hr-workspace.store';
import { NavSection } from '../nav-models';
import { PortalShellComponent } from '../portal-shell.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [PortalShellComponent],
  template: `
    <app-portal-shell
      portalTitle="HRMS & Payroll"
      portalBadge="Company Admin Portal"
      [sections]="sections()"
    />
  `,
})
export class AdminLayoutComponent {
  private readonly store = inject(HrWorkspaceStore);

  readonly sections = computed<NavSection[]>(() => [
    {
      title: 'Overview',
      items: [{ label: 'Dashboard', route: '/app/dashboard' }],
    },
    {
      title: 'Core HR',
      items: [
        {
          label: 'Organization & Branches',
          route: '/app/organization',
          permissions: [PermissionCodes.ORG_VIEW],
        },
        {
          label: 'Employees',
          route: '/app/employees',
          badge: String(this.store.totalActiveHeadcount()),
          permissions: [PermissionCodes.EMPLOYEE_VIEW],
        },
        {
          label: 'Recruitment (ATS)',
          route: '/app/recruitment',
          permissions: [PermissionCodes.EMPLOYEE_VIEW],
        },
        {
          label: 'Onboarding',
          route: '/app/onboarding',
          permissions: [PermissionCodes.EMPLOYEE_VIEW],
        },
      ],
    },
    {
      title: 'Workforce & Time',
      items: [
        { label: 'Attendance', route: '/app/attendance' },
        {
          label: 'Leave Management',
          route: '/app/leave',
          badge: this.store.pendingLeaveCount() ? String(this.store.pendingLeaveCount()) : undefined,
        },
        { label: 'Shifts & Roster', route: '/app/shifts' },
      ],
    },
    {
      title: 'Payroll & Growth',
      items: [
        { label: 'Salary & Payroll', route: '/app/payroll' },
        { label: 'Payroll Runs', route: '/app/payroll/runs' },
        { label: 'Performance & KPIs', route: '/app/performance' },
        {
          label: 'Expenses',
          route: '/app/expenses',
          badge: this.store.pendingExpenseCount() ? String(this.store.pendingExpenseCount()) : undefined,
        },
        { label: 'Assets', route: '/app/assets' },
        { label: 'Training', route: '/app/training' },
        { label: 'Separation & FnF', route: '/app/separation' },
      ],
    },
    {
      title: 'Analytics & Admin',
      items: [
        { label: 'Reports & Exports', route: '/app/reports' },
        {
          label: 'Users & Roles',
          route: '/app/users',
          permissions: [PermissionCodes.USER_VIEW, PermissionCodes.ROLE_VIEW],
        },
        { label: 'Subscription & Billing', route: '/app/subscriptions' },
        { label: 'Settings & MFA', route: '/app/settings' },
      ],
    },
  ]);
}
