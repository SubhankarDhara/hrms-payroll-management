import { Component } from '@angular/core';
import { NavSection } from '../nav-models';
import { PortalShellComponent } from '../portal-shell.component';

@Component({
  selector: 'app-employee-layout',
  standalone: true,
  imports: [PortalShellComponent],
  template: `
    <app-portal-shell
      portalTitle="HRMS Self-Service"
      portalBadge="Employee Self-Service (ESS)"
      [sections]="sections"
      [isEmployeePortal]="true"
    />
  `,
})
export class EmployeeLayoutComponent {
  readonly sections: NavSection[] = [
    {
      title: 'My Workspace',
      items: [
        { label: 'My Dashboard', route: '/employee/dashboard' },
        { label: 'My Profile & Docs', route: '/employee/profile' },
        { label: 'My Attendance', route: '/employee/attendance' },
        { label: 'Leave & Holidays', route: '/employee/leave' },
        { label: 'Payslips & Tax', route: '/employee/payslips' },
      ],
    },
  ];
}
