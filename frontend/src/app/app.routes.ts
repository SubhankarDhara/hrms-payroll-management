import { Routes } from '@angular/router';
import { PermissionCodes } from './core/constants/permissions';
import { authGuard, guestGuard, permissionGuard, superAdminGuard } from './core/guards/auth.guards';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing.page').then((m) => m.LandingPage),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/forgot-password.page').then((m) => m.ForgotPasswordPage),
  },
  {
    path: 'super-admin',
    canActivate: [superAdminGuard],
    loadComponent: () =>
      import('./layout/super-admin-layout/super-admin-layout.component').then(
        (m) => m.SuperAdminLayoutComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/super-admin/super-admin-dashboard.page').then(
            (m) => m.SuperAdminDashboardPage,
          ),
      },
      {
        path: 'tenants',
        loadComponent: () =>
          import('./features/super-admin/super-admin-tenants.page').then(
            (m) => m.SuperAdminTenantsPage,
          ),
      },
      {
        path: 'subscriptions',
        loadComponent: () =>
          import('./features/super-admin/super-admin-subscriptions.page').then(
            (m) => m.SuperAdminSubscriptionsPage,
          ),
      },
      {
        path: 'audit-logs',
        loadComponent: () =>
          import('./features/super-admin/super-admin-audit-logs.page').then(
            (m) => m.SuperAdminAuditLogsPage,
          ),
      },
    ],
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/admin-layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/company-dashboard.page').then((m) => m.CompanyDashboardPage),
      },
      {
        path: 'organization',
        canActivate: [permissionGuard([PermissionCodes.ORG_VIEW])],
        loadComponent: () =>
          import('./features/organization/organization.page').then((m) => m.OrganizationPage),
      },
      {
        path: 'employees',
        canActivate: [permissionGuard([PermissionCodes.EMPLOYEE_VIEW])],
        loadComponent: () =>
          import('./features/employees/employees-list.page').then((m) => m.EmployeesListPage),
      },
      {
        path: 'employees/create',
        canActivate: [permissionGuard([PermissionCodes.EMPLOYEE_CREATE])],
        loadComponent: () =>
          import('./features/employees/employee-create.page').then((m) => m.EmployeeCreatePage),
      },
      {
        path: 'employees/:id',
        canActivate: [permissionGuard([PermissionCodes.EMPLOYEE_VIEW])],
        loadComponent: () =>
          import('./features/employees/employee-detail.page').then((m) => m.EmployeeDetailPage),
      },
      {
        path: 'recruitment',
        loadComponent: () =>
          import('./features/recruitment/recruitment.page').then((m) => m.RecruitmentPage),
      },
      {
        path: 'onboarding',
        loadComponent: () =>
          import('./features/onboarding/onboarding.page').then((m) => m.OnboardingPage),
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./features/attendance/attendance.page').then((m) => m.AttendancePage),
      },
      {
        path: 'leave',
        loadComponent: () => import('./features/leave/leave.page').then((m) => m.LeavePage),
      },
      {
        path: 'shifts',
        loadComponent: () => import('./features/shifts/shifts.page').then((m) => m.ShiftsPage),
      },
      {
        path: 'payroll',
        loadComponent: () => import('./features/payroll/payroll.page').then((m) => m.PayrollPage),
      },
      {
        path: 'payroll/runs',
        loadComponent: () =>
          import('./features/payroll/payroll-runs.page').then((m) => m.PayrollRunsPage),
      },
      {
        path: 'performance',
        loadComponent: () =>
          import('./features/performance/performance.page').then((m) => m.PerformancePage),
      },
      {
        path: 'expenses',
        loadComponent: () => import('./features/expenses/expenses.page').then((m) => m.ExpensesPage),
      },
      {
        path: 'assets',
        loadComponent: () => import('./features/assets/assets.page').then((m) => m.AssetsPage),
      },
      {
        path: 'training',
        loadComponent: () => import('./features/training/training.page').then((m) => m.TrainingPage),
      },
      {
        path: 'separation',
        loadComponent: () =>
          import('./features/separation/separation.page').then((m) => m.SeparationPage),
      },
      {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports.page').then((m) => m.ReportsPage),
      },
      {
        path: 'users',
        canActivate: [permissionGuard([PermissionCodes.USER_VIEW, PermissionCodes.ROLE_VIEW])],
        loadComponent: () =>
          import('./features/users/users-roles.page').then((m) => m.UsersRolesPage),
      },
      {
        path: 'subscriptions',
        loadComponent: () =>
          import('./features/subscriptions/subscriptions.page').then((m) => m.SubscriptionsPage),
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.page').then((m) => m.SettingsPage),
      },
    ],
  },
  {
    path: 'employee',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/employee-layout/employee-layout.component').then(
        (m) => m.EmployeeLayoutComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/self-service/ess-dashboard.page').then((m) => m.EssDashboardPage),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/self-service/ess-profile.page').then((m) => m.EssProfilePage),
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./features/self-service/ess-attendance.page').then((m) => m.EssAttendancePage),
      },
      {
        path: 'leave',
        loadComponent: () =>
          import('./features/self-service/ess-leave.page').then((m) => m.EssLeavePage),
      },
      {
        path: 'payslips',
        loadComponent: () =>
          import('./features/self-service/ess-payslips.page').then((m) => m.EssPayslipsPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
