import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { PlanSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import { DEFAULT_BRAND_PRIMARY, DEFAULT_BRAND_SECONDARY, ThemeService } from '../../core/services/theme.service';
import { ToastService, extractApiError } from '../../core/services/toast.service';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, InrCurrencyPipe],
  template: `
    <div class="register-shell">
      <div class="top-bar">
        <a routerLink="/" class="back-link">← Back to Home</a>
        <span class="top-right">
          Already have a workspace?
          <a routerLink="/login" class="signin-link">Sign In →</a>
        </span>
      </div>

      <div class="register-grid">
        <form [formGroup]="form" (ngSubmit)="submit()" class="register-card animate-rise" novalidate>
          <div class="header">
            <span class="pill">Multi-Tenant SaaS Onboarding</span>
            <h1>Create your organization workspace</h1>
            <p>Upload your company logo to auto-theme your HRMS &amp; Payroll portal.</p>
          </div>

          @if (errorMessage()) {
            <div class="alert-error animate-shake" role="alert">{{ errorMessage() }}</div>
          }

          <div class="form-grid">
            <div class="form-field">
              <label for="organizationName">Organization Name</label>
              <input
                id="organizationName"
                type="text"
                formControlName="organizationName"
                placeholder="Acme Technologies Pvt Ltd"
                (input)="onOrgNameInput()"
              />
              @if (form.controls.organizationName.touched && form.controls.organizationName.invalid) {
                <span class="field-error">Enter at least 2 characters.</span>
              }
            </div>

            <div class="form-field">
              <label for="tenantCode">Tenant Code (3-40 chars)</label>
              <input
                id="tenantCode"
                type="text"
                formControlName="tenantCode"
                placeholder="ACME"
                (input)="tenantCodeEdited.set(true)"
              />
              @if (form.controls.tenantCode.touched && form.controls.tenantCode.invalid) {
                <span class="field-error">Use 3-40 letters, numbers, hyphens, or underscores.</span>
              }
            </div>

            <div class="form-field">
              <label for="adminFullName">Admin Full Name</label>
              <input id="adminFullName" type="text" formControlName="adminFullName" placeholder="Ananya Deshmukh" />
              @if (form.controls.adminFullName.touched && form.controls.adminFullName.invalid) {
                <span class="field-error">Admin full name is required.</span>
              }
            </div>

            <div class="form-field">
              <label for="email">Work Email</label>
              <input id="email" type="email" formControlName="email" placeholder="admin@acme.in" />
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <span class="field-error">Enter a valid work email address.</span>
              }
            </div>

            <div class="form-field">
              <label for="password">Password (min 8 chars)</label>
              <div class="password-wrap">
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="StrongPass@123"
                  (input)="passwordValue.set(form.controls.password.value)"
                />
                <button type="button" class="toggle-pw" (click)="showPassword.set(!showPassword())">
                  {{ showPassword() ? 'Hide' : 'Show' }}
                </button>
              </div>
              <div class="strength-bar">
                <div
                  class="strength-fill"
                  [style.width.%]="passwordStrength().pct"
                  [class]="passwordStrength().cls"
                ></div>
              </div>
              <small class="strength-label">Password strength: {{ passwordStrength().label }}</small>
              @if (form.controls.password.touched && form.controls.password.invalid) {
                <span class="field-error">Minimum 8 characters required.</span>
              }
            </div>

            <div class="form-field">
              <label for="phone">Phone (optional)</label>
              <input id="phone" type="text" formControlName="phone" placeholder="+91 98450 00000" />
            </div>

            <div class="form-field">
              <label for="planCode">Subscription Plan</label>
              <select id="planCode" formControlName="planCode" (change)="syncSelectedPlan()">
                @for (plan of plans(); track plan.code) {
                  <option [value]="plan.code">
                    {{ plan.name }} ({{ plan.custom ? 'Custom' : (plan.monthlyPrice | inr) + '/mo' }})
                  </option>
                }
              </select>
            </div>

            <div class="form-field">
              <label for="billingCycle">Billing Cycle</label>
              <select id="billingCycle" formControlName="billingCycle" (change)="syncSelectedPlan()">
                <option value="MONTHLY">Monthly Billing</option>
                <option value="ANNUAL">Annual Billing (Save ~17%)</option>
              </select>
            </div>
          </div>

          <div class="logo-uploader">
            <div class="logo-upload-left">
              <label for="companyLogo">Company Logo (Auto-extracts portal color theme)</label>
              <input
                id="companyLogo"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                (change)="onLogoSelected($event)"
              />
            </div>
            <div class="color-pickers">
              <label class="swatch-pick">
                <span>Primary</span>
                <input
                  type="color"
                  [value]="brandPrimary()"
                  (input)="onColorPick('primary', $any($event.target).value)"
                />
              </label>
              <label class="swatch-pick">
                <span>Accent</span>
                <input
                  type="color"
                  [value]="brandSecondary()"
                  (input)="onColorPick('secondary', $any($event.target).value)"
                />
              </label>
            </div>
          </div>

          <div class="actions">
            <a routerLink="/login" class="btn-secondary">Back to Sign In</a>
            <button type="submit" class="btn-primary submit-btn" [disabled]="submitting()">
              @if (submitting()) {
                <span class="spinner" aria-hidden="true"></span>
                Provisioning workspace...
              } @else {
                Launch Workspace →
              }
            </button>
          </div>
        </form>

        <aside class="summary-panel animate-rise-delay" [style.border-top]="'4px solid ' + brandPrimary()">
          <span class="summary-tag">Live Workspace Summary</span>

          <div class="brand-preview-row">
            @if (logoDataUrl()) {
              <img [src]="logoDataUrl()" alt="Uploaded company logo" class="summary-logo" />
            } @else {
              <div class="summary-monogram" [style.background]="brandPrimary()">
                {{ (form.controls.tenantCode.value || 'HR').slice(0, 2).toUpperCase() }}
              </div>
            }
            <div>
              <h3>{{ form.controls.organizationName.value || 'Your Organization' }}</h3>
              <div class="tenant-badge">
                Code: <strong>{{ (form.controls.tenantCode.value || 'ACME').toUpperCase() }}</strong>
              </div>
            </div>
          </div>

          <div class="palette-preview">
            <span>Extracted Brand Colors:</span>
            <div class="swatches">
              <span class="swatch" [style.background]="brandPrimary()" [title]="brandPrimary()"></span>
              <span class="swatch" [style.background]="brandSecondary()" [title]="brandSecondary()"></span>
            </div>
          </div>

          @if (selectedPlan(); as plan) {
            <div class="plan-box">
              <div class="plan-row">
                <span>Selected Tier</span>
                <strong>{{ plan.name }}</strong>
              </div>
              <div class="plan-row">
                <span>Price</span>
                <strong>
                  @if (plan.custom) {
                    Custom
                  } @else if (selectedCycle() === 'ANNUAL') {
                    {{ plan.annualPrice | inr }}/year
                  } @else {
                    {{ plan.monthlyPrice | inr }}/month
                  }
                </strong>
              </div>
              <div class="plan-row">
                <span>Free Trial</span>
                <strong>{{ plan.trialDays }} Days</strong>
              </div>
              <div class="plan-row">
                <span>Employee Cap</span>
                <strong>{{ plan.employeeLimit ?? 'Unlimited' }}</strong>
              </div>
            </div>
          }

          <ul class="provision-list">
            <li>✓ Company logo stored per tenant</li>
            <li>✓ Dynamic UI theme synced to logo colors</li>
            <li>✓ Auto-provisioned Head Office &amp; RBAC roles</li>
            <li>✓ Immediate Owner login &amp; JWT session</li>
          </ul>
        </aside>
      </div>
    </div>
  `,
  styles: [
    `
      .register-shell { min-height: 100vh; padding: 1.5rem; background: radial-gradient(circle at top left, var(--brand-soft), #f8fafc 55%); }
      .top-bar { max-width: 1080px; margin: 0 auto 1.15rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; font-size: 0.85rem; }
      .back-link { font-weight: 600; color: #334155; }
      .signin-link { color: var(--brand-primary); font-weight: 700; margin-left: 0.25rem; }
      .register-grid { max-width: 1080px; margin: 0 auto; display: grid; grid-template-columns: 1.35fr 0.75fr; gap: 1.25rem; align-items: start; }
      .register-card { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 1.65rem; box-shadow: 0 20px 45px rgba(15, 23, 42, 0.06); }
      .pill { display: inline-block; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--brand-primary-hover); background: var(--brand-soft); padding: 0.22rem 0.6rem; border-radius: 999px; }
      .header h1 { margin: 0.6rem 0 0.25rem; font-size: 1.38rem; }
      .header p { margin: 0 0 1.1rem; color: #6b7280; font-size: 0.84rem; }
      .strength-bar { height: 5px; border-radius: 999px; background: #e5e7eb; overflow: hidden; margin-top: 0.2rem; }
      .strength-fill { height: 100%; transition: width 0.25s ease, background-color 0.25s ease; }
      .strength-fill.weak { background: #e11d48; }
      .strength-fill.fair { background: #f59e0b; }
      .strength-fill.strong { background: #10b981; }
      .strength-label { font-size: 0.72rem; color: #6b7280; }
      .logo-uploader { margin-top: 0.9rem; padding: 0.85rem; border: 1px dashed #cbd5e1; border-radius: 12px; background: #f9fafb; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; }
      .logo-upload-left { display: grid; gap: 0.35rem; }
      .logo-upload-left label { font-size: 0.76rem; font-weight: 600; color: #374151; }
      .color-pickers { display: flex; gap: 0.65rem; align-items: center; }
      .swatch-pick { display: flex; align-items: center; gap: 0.35rem; font-size: 0.74rem; font-weight: 600; color: #374151; }
      .swatch-pick input[type='color'] { width: 36px; height: 36px; padding: 2px; border: 1px solid #d1d5db; border-radius: 8px; background: #fff; cursor: pointer; }
      .actions { margin-top: 1.2rem; display: flex; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; }
      .submit-btn { min-width: 185px; }
      .summary-panel { background: #ffffff; color: #111827; border: 1px solid #e5e7eb; border-radius: 16px; padding: 1.35rem; box-shadow: 0 18px 40px rgba(15, 23, 42, 0.06); position: sticky; top: 1.25rem; }
      .summary-tag { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--brand-primary-hover); }
      .brand-preview-row { display: flex; align-items: center; gap: 0.75rem; margin: 0.7rem 0 0.85rem; }
      .summary-logo { width: 48px; height: 48px; border-radius: 12px; object-fit: contain; border: 1px solid #e5e7eb; background: #f9fafb; padding: 3px; }
      .summary-monogram { width: 48px; height: 48px; border-radius: 12px; color: #ffffff; font-weight: 800; display: grid; place-items: center; font-size: 1rem; flex-shrink: 0; }
      .brand-preview-row h3 { margin: 0; font-size: 1.02rem; }
      .tenant-badge { font-size: 0.75rem; color: #6b7280; margin-top: 0.15rem; }
      .palette-preview { display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem; color: #4b5563; padding: 0.55rem 0.75rem; border-radius: 10px; background: #f9fafb; border: 1px solid #e5e7eb; margin-bottom: 0.85rem; }
      .swatches { display: flex; gap: 0.4rem; }
      .swatch { width: 22px; height: 22px; border-radius: 6px; border: 1px solid rgba(0, 0, 0, 0.12); }
      .plan-box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 0.8rem; display: grid; gap: 0.42rem; margin-bottom: 0.85rem; }
      .plan-row { display: flex; justify-content: space-between; font-size: 0.8rem; }
      .plan-row span { color: #6b7280; }
      .provision-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.4rem; font-size: 0.78rem; color: #374151; }
      @media (max-width: 920px) {
        .register-grid { grid-template-columns: 1fr; }
        .summary-panel { position: static; }
      }
    `,
  ],
})
export class RegisterPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly saasApi = inject(SaasApiService);
  private readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly showPassword = signal(false);
  readonly tenantCodeEdited = signal(false);
  readonly passwordValue = signal('');
  readonly selectedPlanCode = signal('STARTER');
  readonly selectedCycle = signal<'MONTHLY' | 'ANNUAL'>('MONTHLY');

  readonly logoDataUrl = signal<string>('');
  readonly brandPrimary = signal<string>(DEFAULT_BRAND_PRIMARY);
  readonly brandSecondary = signal<string>(DEFAULT_BRAND_SECONDARY);

  readonly plans = signal<PlanSummary[]>([
    { id: 1, code: 'STARTER', name: 'Starter', description: '', monthlyPrice: 999, annualPrice: 9990, currency: 'INR', employeeLimit: 20, trialDays: 14, custom: false },
    { id: 2, code: 'GROWTH', name: 'Growth', description: '', monthlyPrice: 2499, annualPrice: 24990, currency: 'INR', employeeLimit: 50, trialDays: 14, custom: false },
    { id: 3, code: 'BUSINESS', name: 'Business', description: '', monthlyPrice: 4999, annualPrice: 49990, currency: 'INR', employeeLimit: 150, trialDays: 14, custom: false },
    { id: 4, code: 'ENTERPRISE', name: 'Enterprise', description: '', monthlyPrice: 0, annualPrice: 0, currency: 'INR', employeeLimit: null, trialDays: 30, custom: true },
  ]);

  readonly selectedPlan = computed(
    () => this.plans().find((p) => p.code === this.selectedPlanCode()) ?? this.plans()[0],
  );

  readonly passwordStrength = computed(() => {
    const pw = this.passwordValue();
    if (!pw) return { label: 'Enter 8+ chars', pct: 0, cls: 'weak' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 1) return { label: 'Weak', pct: 30, cls: 'weak' };
    if (score <= 2) return { label: 'Fair', pct: 60, cls: 'fair' };
    if (score === 3) return { label: 'Good', pct: 82, cls: 'fair' };
    return { label: 'Strong', pct: 100, cls: 'strong' };
  });

  readonly form = this.fb.nonNullable.group({
    organizationName: ['', [Validators.required, Validators.minLength(2)]],
    tenantCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]{3,40}$/)]],
    adminFullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: [''],
    planCode: ['STARTER'],
    billingCycle: ['MONTHLY' as 'MONTHLY' | 'ANNUAL'],
  });

  ngOnInit(): void {
    const qPlan = this.route.snapshot.queryParamMap.get('plan');
    const qCycle = this.route.snapshot.queryParamMap.get('cycle');
    if (qPlan) {
      const normalized = qPlan.toUpperCase();
      this.form.patchValue({ planCode: normalized });
      this.selectedPlanCode.set(normalized);
    }
    if (qCycle === 'ANNUAL' || qCycle === 'MONTHLY') {
      this.form.patchValue({ billingCycle: qCycle });
      this.selectedCycle.set(qCycle);
    }

    this.saasApi.getPlans().subscribe({
      next: (list) => {
        if (list.length) this.plans.set(list);
      },
      error: () => {
        // Fallback default plans remain visible if backend is offline
      },
    });
  }

  async onLogoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const branding = await this.themeService.processLogoFile(file);
      this.logoDataUrl.set(branding.logoDataUrl);
      this.brandPrimary.set(branding.primaryColor);
      this.brandSecondary.set(branding.secondaryColor);
      this.themeService.applyBrandTheme(branding.primaryColor, branding.secondaryColor);
      this.toast.success('Logo theme applied', `Palette ${branding.primaryColor} + ${branding.secondaryColor}`);
    } catch (err) {
      this.toast.error('Logo error', extractApiError(err).message);
    }
  }

  onColorPick(which: 'primary' | 'secondary', color: string): void {
    if (which === 'primary') {
      this.brandPrimary.set(color);
    } else {
      this.brandSecondary.set(color);
    }
    this.themeService.applyBrandTheme(this.brandPrimary(), this.brandSecondary());
  }

  onOrgNameInput(): void {
    if (this.tenantCodeEdited()) return;
    const raw = this.form.controls.organizationName.value
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 20);
    if (raw.length >= 3) {
      this.form.patchValue({ tenantCode: raw }, { emitEvent: false });
    }
  }

  syncSelectedPlan(): void {
    this.selectedPlanCode.set(this.form.controls.planCode.value);
    this.selectedCycle.set(this.form.controls.billingCycle.value);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set('');

    const raw = this.form.getRawValue();
    this.authService
      .register({
        organizationName: raw.organizationName.trim(),
        tenantCode: raw.tenantCode.trim().toUpperCase(),
        adminFullName: raw.adminFullName.trim(),
        email: raw.email.trim(),
        password: raw.password,
        phone: raw.phone.trim() || undefined,
        planCode: raw.planCode,
        billingCycle: raw.billingCycle,
        logoDataUrl: this.logoDataUrl() || undefined,
        brandPrimaryColor: this.brandPrimary(),
        brandSecondaryColor: this.brandSecondary(),
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.toast.success('Workspace provisioned', `Tenant ${res.user.tenantCode} created.`);
          void this.router.navigate([this.authService.defaultLandingRoute()]);
        },
        error: (err) => {
          this.submitting.set(false);
          const parsed = extractApiError(err);
          const details = parsed.fieldErrors.map((e) => `${e.field}: ${e.message}`).join(' · ');
          this.errorMessage.set(details ? `${parsed.message} (${details})` : parsed.message);
        },
      });
  }
}
