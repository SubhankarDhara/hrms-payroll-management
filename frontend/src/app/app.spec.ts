import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { AuthService } from './core/auth/auth.service';
import { RoleNames } from './core/constants/permissions';
import { HrWorkspaceStore } from './core/services/hr-workspace.store';
import { DEFAULT_BRAND_PRIMARY, ThemeService } from './core/services/theme.service';
import { ToastService } from './core/services/toast.service';
import { LoginPage } from './features/auth/login.page';
import { RegisterPage } from './features/auth/register.page';
import { CompanyDashboardPage } from './features/dashboard/company-dashboard.page';
import { EmployeesListPage } from './features/employees/employees-list.page';
import { LandingPage } from './features/landing/landing.page';
import { OrganizationPage } from './features/organization/organization.page';
import { PayrollRunsPage } from './features/payroll/payroll-runs.page';
import { EssLeavePage } from './features/self-service/ess-leave.page';
import { ExportMenuComponent } from './shared/components/export-menu.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';
import { InrCurrencyPipe } from './shared/pipes/inr-currency.pipe';
import { PortalShellComponent } from './layout/portal-shell.component';

describe('HRMS Frontend End-to-End Flow & UI Tests', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        App,
        LandingPage,
        LoginPage,
        RegisterPage,
        CompanyDashboardPage,
        EmployeesListPage,
        OrganizationPage,
        PayrollRunsPage,
        EssLeavePage,
        ExportMenuComponent,
        PortalShellComponent,
        ToastContainerComponent,
      ],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('should create the root app shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render landing page, switch preview tabs, and toggle annual pricing', () => {
    const fixture = TestBed.createComponent(LandingPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('One Unified HRMS');
    cmp.activeTabId.set('ess');
    cmp.billingCycle.set('ANNUAL');
    fixture.detectChanges();
    expect(el.textContent).toContain('Zero-friction Employee Experience');
    expect(el.textContent).toContain('/year');
  });

  it('should validate signup form, auto-generate tenant code, and score password strength', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    cmp.submit();
    expect(cmp.form.controls.organizationName.touched).toBe(true);
    expect(cmp.form.invalid).toBe(true);

    cmp.form.controls.organizationName.setValue('Vertex Tech India');
    cmp.onOrgNameInput();
    expect(cmp.form.controls.tenantCode.value).toBe('VERTEX_TECH_INDIA');

    cmp.passwordValue.set('StrongPass@123');
    expect(cmp.passwordStrength().label).toBe('Strong');
  });

  it('should support login password toggle, PLATFORM quick-fill, and validation', () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    cmp.submit();
    expect(cmp.form.controls.tenantCode.touched).toBe(true);
    expect(cmp.form.invalid).toBe(true);

    cmp.fillSuperAdmin();
    expect(cmp.form.controls.tenantCode.value).toBe('PLATFORM');
    expect(cmp.form.valid).toBe(true);

    expect(cmp.showPassword()).toBe(false);
    cmp.showPassword.set(true);
    expect(cmp.showPassword()).toBe(true);
  });

  it('should support Add/Edit popup validation and Delete confirmation on EmployeesListPage', () => {
    const store = TestBed.inject(HrWorkspaceStore);
    const toast = TestBed.inject(ToastService);
    const fixture = TestBed.createComponent(EmployeesListPage);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;
    const initialCount = store.employees().length;

    cmp.openAdd();
    expect(cmp.modalOpen()).toBe(true);

    // Invalid empty submit keeps modal open and triggers validation
    cmp.save();
    expect(cmp.form.invalid).toBe(true);
    expect(cmp.modalOpen()).toBe(true);
    expect(toast.toasts().some((t) => t.type === 'error')).toBe(true);

    // Valid add
    cmp.form.patchValue({
      fullName: 'Riya Verma',
      email: 'riya@acme.in',
      phone: '+91 98765 43210',
      designation: 'QA Lead',
    });
    cmp.save();
    expect(cmp.modalOpen()).toBe(false);
    expect(store.employees().length).toBe(initialCount + 1);

    const added = store.employees()[0];
    cmp.openEdit(added);
    cmp.form.patchValue({ designation: 'Principal QA Lead' });
    cmp.save();
    expect(store.employees()[0].designation).toBe('Principal QA Lead');

    // Delete confirmation flow
    cmp.deleteTarget.set(added);
    cmp.confirmDelete();
    expect(cmp.deleteTarget()).toBeNull();
    expect(store.employees().length).toBe(initialCount);
  });

  it('should open colorful PDF Report preview in ExportMenuComponent', () => {
    const fixture = TestBed.createComponent(ExportMenuComponent);
    fixture.componentRef.setInput('filename', 'employees-directory');
    fixture.componentRef.setInput('rows', [
      { employeeCode: 'EMP-0101', fullName: 'Aarav Sharma', department: 'Engineering' },
    ]);
    fixture.detectChanges();

    fixture.componentInstance.previewOpen.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('HRMS & PAYROLL SAAS');
    expect(el.textContent).toContain('Employees Directory');
    expect(el.textContent).toContain('Aarav Sharma');
  });

  it('should render and dismiss styled Toast notifications', () => {
    const toast = TestBed.inject(ToastService);
    const fixture = TestBed.createComponent(ToastContainerComponent);
    toast.success('Saved', 'Employee record updated');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Employee record updated');

    const latest = toast.toasts()[toast.toasts().length - 1];
    toast.dismiss(latest.id);
    fixture.detectChanges();
    expect(toast.toasts().some((t) => t.id === latest.id)).toBe(false);
  });

  it('should compute payroll runs and handle ESS leave add/edit/delete', () => {
    const store = TestBed.inject(HrWorkspaceStore);
    const payrollFixture = TestBed.createComponent(PayrollRunsPage);
    payrollFixture.detectChanges();
    const initialRuns = store.payrollRuns().length;
    payrollFixture.componentInstance.createRun();
    expect(store.payrollRuns().length).toBe(initialRuns + 1);

    const essLeaveFixture = TestBed.createComponent(EssLeavePage);
    essLeaveFixture.detectChanges();
    const essCmp = essLeaveFixture.componentInstance;
    const initialLeaves = store.leaveApplications().length;
    essCmp.openAdd();
    essCmp.form.patchValue({ reason: 'Family travel' });
    essCmp.save();
    expect(store.leaveApplications().length).toBe(initialLeaves + 1);

    const createdLeave = store.leaveApplications()[0];
    essCmp.deleteTarget.set(createdLeave);
    essCmp.confirmDelete();
    expect(store.leaveApplications().length).toBe(initialLeaves);
  });

  it('should format INR currency values accurately and default auth landing route', () => {
    const pipe = new InrCurrencyPipe();
    expect(pipe.transform(150000)).toBe('₹1,50,000');
    const auth = TestBed.inject(AuthService);
    auth.clearSession();
    expect(auth.defaultLandingRoute()).toBe('/login');
    expect(auth.hasRole(RoleNames.SUPER_ADMIN)).toBe(false);
  });

  it('should render CompanyDashboardPage with KPI cards and SVG charts', () => {
    const fixture = TestBed.createComponent(CompanyDashboardPage);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Welcome back');
    expect(el.textContent).toContain('Payroll Payout Trend');
    expect(el.textContent).toContain('Headcount by Department');
    expect(el.querySelectorAll('svg').length).toBeGreaterThanOrEqual(4);
  });

  it('should apply and reset dynamic company brand theme colors', () => {
    const theme = TestBed.inject(ThemeService);
    theme.applyBrandTheme('#2563eb', '#1e40af');
    expect(theme.primaryColor()).toBe('#2563eb');
    expect(theme.secondaryColor()).toBe('#1e40af');
    expect(document.documentElement.style.getPropertyValue('--brand-primary')).toBe('#2563eb');

    theme.resetTheme();
    expect(theme.primaryColor()).toBe(DEFAULT_BRAND_PRIMARY);
    expect(document.documentElement.style.getPropertyValue('--brand-primary')).toBe(DEFAULT_BRAND_PRIMARY);
  });

  it('should extract two distinct user-friendly colors from a multi-color logo palette', () => {
    const theme = TestBed.inject(ThemeService);
    const pixels = new Uint8ClampedArray(40 * 4);
    for (let i = 0; i < 40; i++) {
      const idx = i * 4;
      if (i < 16) {
        // Blue-cyan region
        pixels[idx] = 18;
        pixels[idx + 1] = 138;
        pixels[idx + 2] = 230;
      } else if (i < 28) {
        // Vibrant emerald/teal region
        pixels[idx] = 28;
        pixels[idx + 1] = 192;
        pixels[idx + 2] = 128;
      } else {
        // Royal purple region
        pixels[idx] = 132;
        pixels[idx + 1] = 40;
        pixels[idx + 2] = 212;
      }
      pixels[idx + 3] = 255;
    }
    const mockCtx = {
      getImageData: () => ({ data: pixels }),
    } as unknown as CanvasRenderingContext2D;

    const palette = theme.extractBrandPalette(mockCtx, 40, 1);
    expect(palette.primaryColor).toMatch(/^#[0-9a-f]{6}$/);
    expect(palette.secondaryColor).toMatch(/^#[0-9a-f]{6}$/);
    expect(palette.primaryColor).not.toBe(palette.secondaryColor);
  });

  it('should render company name and logo in PortalShellComponent sidebar header', () => {
    const auth = TestBed.inject(AuthService) as unknown as {
      _user: { set: (value: unknown) => void };
    };
    auth._user.set({
      userId: 1,
      tenantId: 10,
      tenantCode: 'COVA_LTD',
      tenantName: 'Cova Business Systems',
      logoDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      brandPrimaryColor: '#05337f',
      brandSecondaryColor: '#032357',
      email: 'admin@cova.in',
      fullName: 'Cova Admin',
      emailVerified: true,
      mfaEnabled: false,
      roles: [RoleNames.ORGANIZATION_OWNER],
      permissions: ['ORG_VIEW'],
      scopedCompanyIds: [],
      scopedBranchIds: [],
    });

    const fixture = TestBed.createComponent(PortalShellComponent);
    fixture.componentRef.setInput('portalTitle', 'HRMS & Payroll');
    fixture.componentRef.setInput('portalBadge', 'Company Portal');
    fixture.componentRef.setInput('sections', []);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Cova Business Systems');
    expect(el.textContent).toContain('COVA_LTD');
    const logoImg = el.querySelector('img.company-logo') as HTMLImageElement | null;
    expect(logoImg).not.toBeNull();
    expect(logoImg?.src).toContain('data:image/png;base64,');

    auth._user.set({
      userId: 1,
      tenantId: 10,
      tenantCode: 'COVA_LTD',
      tenantName: 'Cova Business Systems',
      logoDataUrl: null,
      brandPrimaryColor: '#05337f',
      brandSecondaryColor: '#032357',
      email: 'admin@cova.in',
      fullName: 'Cova Admin',
      emailVerified: true,
      mfaEnabled: false,
      roles: [RoleNames.ORGANIZATION_OWNER],
      permissions: ['ORG_VIEW'],
      scopedCompanyIds: [],
      scopedBranchIds: [],
    });
    fixture.detectChanges();
    expect(el.querySelector('.company-monogram')?.textContent?.trim()).toBe('CB');
    auth._user.set(null);
  });
});
