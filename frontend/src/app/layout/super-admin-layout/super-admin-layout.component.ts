import { Component } from '@angular/core';
import { PermissionCodes } from '../../core/constants/permissions';
import { NavSection } from '../nav-models';
import { PortalShellComponent } from '../portal-shell.component';

@Component({
  selector: 'app-super-admin-layout',
  standalone: true,
  imports: [PortalShellComponent],
  template: `
    <app-portal-shell
      portalTitle="HRMS SaaS"
      portalBadge="SaaS Super Admin Portal"
      [sections]="sections"
    />
  `,
})
export class SuperAdminLayoutComponent {
  readonly sections: NavSection[] = [
    {
      title: 'Platform Governance',
      items: [
        {
          label: 'Platform Dashboard',
          route: '/super-admin/dashboard',
          permissions: [PermissionCodes.PLATFORM_TENANT_VIEW],
        },
        {
          label: 'Tenant Organizations',
          route: '/super-admin/tenants',
          permissions: [PermissionCodes.PLATFORM_TENANT_VIEW],
        },
        {
          label: 'Plans & Subscriptions',
          route: '/super-admin/subscriptions',
          permissions: [PermissionCodes.PLATFORM_TENANT_VIEW],
        },
        {
          label: 'Platform Audit Logs',
          route: '/super-admin/audit-logs',
          permissions: [PermissionCodes.PLATFORM_AUDIT_VIEW],
        },
      ],
    },
  ];
}
