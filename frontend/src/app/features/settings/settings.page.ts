import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { MfaSetupResponse } from '../../core/models/auth.model';
import { DEFAULT_BRAND_PRIMARY, DEFAULT_BRAND_SECONDARY, ThemeService } from '../../core/services/theme.service';
import { ToastService, extractApiError } from '../../core/services/toast.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [ReactiveFormsModule, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Workspace Settings, Branding &amp; Security</h1>
        <p>Manage company logo, dynamic brand theme, two-factor authentication (MFA), and session identity.</p>
      </div>
      <button type="button" class="btn-secondary" (click)="refreshProfile()">Sync Profile (/me)</button>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-top">
          <h3 class="card-title">Company Logo &amp; Dynamic Theme</h3>
          <span class="palette-dots">
            <span class="dot" [style.background]="brandPrimary()"></span>
            <span class="dot" [style.background]="brandSecondary()"></span>
          </span>
        </div>

        <div class="logo-preview-box">
          @if (logoDataUrl()) {
            <img [src]="logoDataUrl()" alt="Company logo" class="logo-img" />
          } @else {
            <div class="logo-placeholder">No Logo</div>
          }
          <div class="logo-controls">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              (change)="onLogoSelected($event)"
            />
            <div class="color-row">
              <label>
                <span>Primary</span>
                <input type="color" [value]="brandPrimary()" (input)="onColorPick('primary', $any($event.target).value)" />
              </label>
              <label>
                <span>Secondary</span>
                <input type="color" [value]="brandSecondary()" (input)="onColorPick('secondary', $any($event.target).value)" />
              </label>
            </div>
          </div>
        </div>

        <div class="brand-actions">
          <button type="button" class="btn-secondary" (click)="resetBranding()">Reset Default</button>
          <button type="button" class="btn-primary" [disabled]="savingBrand()" (click)="saveBranding()">
            {{ savingBrand() ? 'Saving...' : 'Save Company Branding' }}
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-top">
          <h3 class="card-title">Signed-in Identity</h3>
          <app-status-badge [status]="user()?.mfaEnabled ? 'ACTIVE' : 'PENDING'" />
        </div>
        <div class="kv">
          <div><span>Full Name</span><strong>{{ user()?.fullName }}</strong></div>
          <div><span>Email</span><strong>{{ user()?.email }}</strong></div>
          <div><span>Organization</span><strong>{{ user()?.tenantName || user()?.tenantCode }}</strong></div>
          <div><span>Email Verified</span><strong>{{ user()?.emailVerified ? 'Yes' : 'No' }}</strong></div>
          <div><span>MFA Enabled</span><strong>{{ user()?.mfaEnabled ? 'Enabled' : 'Disabled' }}</strong></div>
          <div><span>Roles</span><strong>{{ user()?.roles?.join(', ') }}</strong></div>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">Two-Factor Authentication (TOTP)</h3>
        @if (!mfaSetup()) {
          <p class="muted">
            Protect privileged Admin &amp; Payroll access with a 6-digit authenticator app (Google Authenticator / Authy).
          </p>
          <button type="button" class="btn-primary" (click)="startMfa()">
            {{ user()?.mfaEnabled ? 'Rotate MFA Secret' : 'Enable MFA' }}
          </button>
        } @else {
          <div class="mfa-box">
            <p class="muted">Add this secret key to your authenticator app, then enter the 6-digit code below:</p>
            <code class="secret-code">{{ mfaSetup()!.secret }}</code>
            <small class="uri-text">{{ mfaSetup()!.otpAuthUri }}</small>

            <form [formGroup]="mfaForm" (ngSubmit)="verifyMfa()" class="mfa-verify">
              <input type="text" maxlength="6" formControlName="code" placeholder="Enter 6-digit code" />
              <button type="submit" class="btn-success">Verify &amp; Activate</button>
            </form>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
      .card-top .card-title { margin: 0; }
      .palette-dots { display: flex; gap: 0.35rem; }
      .dot { width: 16px; height: 16px; border-radius: 5px; border: 1px solid rgba(0, 0, 0, 0.12); }
      .logo-preview-box { display: flex; align-items: center; gap: 0.9rem; padding: 0.75rem; border: 1px dashed #d1d5db; border-radius: 10px; background: #f9fafb; margin-bottom: 0.85rem; }
      .logo-img { width: 58px; height: 58px; border-radius: 10px; object-fit: contain; background: #fff; border: 1px solid #e5e7eb; padding: 3px; flex-shrink: 0; }
      .logo-placeholder { width: 58px; height: 58px; border-radius: 10px; background: #e5e7eb; color: #6b7280; display: grid; place-items: center; font-size: 0.68rem; font-weight: 700; flex-shrink: 0; }
      .logo-controls { display: grid; gap: 0.45rem; flex: 1; min-width: 0; }
      .color-row { display: flex; gap: 0.75rem; }
      .color-row label { display: flex; align-items: center; gap: 0.35rem; font-size: 0.74rem; font-weight: 600; color: #374151; }
      .color-row input[type='color'] { width: 36px; height: 36px; padding: 2px; border: 1px solid #d1d5db; border-radius: 8px; cursor: pointer; }
      .brand-actions { display: flex; justify-content: flex-end; gap: 0.5rem; }
      .kv { display: grid; gap: 0.48rem; font-size: 0.8rem; }
      .kv > div { display: flex; justify-content: space-between; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.36rem; }
      .kv span { color: #6b7280; }
      .muted { color: #4b5563; font-size: 0.8rem; margin-top: 0; }
      .mfa-box { display: grid; gap: 0.7rem; }
      .secret-code { display: block; padding: 0.6rem 0.8rem; background: #111827; color: #f8fafc; border-radius: 8px; font-size: 0.88rem; letter-spacing: 0.08em; }
      .uri-text { font-size: 0.72rem; color: #6b7280; word-break: break-all; }
      .mfa-verify { display: flex; gap: 0.5rem; }
      .mfa-verify input { flex: 1; height: 36px; padding: 0 0.72rem; border: 1px solid #d1d5db; border-radius: 8px; }
    `,
  ],
})
export class SettingsPage {
  private readonly authService = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly user = this.authService.user;
  readonly mfaSetup = signal<MfaSetupResponse | null>(null);
  readonly savingBrand = signal(false);

  readonly logoDataUrl = signal<string>(this.user()?.logoDataUrl ?? '');
  readonly brandPrimary = signal<string>(this.user()?.brandPrimaryColor ?? DEFAULT_BRAND_PRIMARY);
  readonly brandSecondary = signal<string>(this.user()?.brandSecondaryColor ?? DEFAULT_BRAND_SECONDARY);

  readonly mfaForm = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  async onLogoSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const extracted = await this.themeService.processLogoFile(file);
      this.logoDataUrl.set(extracted.logoDataUrl);
      this.brandPrimary.set(extracted.primaryColor);
      this.brandSecondary.set(extracted.secondaryColor);
      this.themeService.applyBrandTheme(extracted.primaryColor, extracted.secondaryColor);
      this.toast.info(
        'Preview updated',
        `Palette ${extracted.primaryColor} + ${extracted.secondaryColor} extracted. Click Save to persist.`,
      );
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

  resetBranding(): void {
    this.logoDataUrl.set('');
    this.brandPrimary.set(DEFAULT_BRAND_PRIMARY);
    this.brandSecondary.set(DEFAULT_BRAND_SECONDARY);
    this.themeService.resetTheme();
  }

  saveBranding(): void {
    this.savingBrand.set(true);
    this.authService
      .updateBranding({
        logoDataUrl: this.logoDataUrl(),
        brandPrimaryColor: this.brandPrimary(),
        brandSecondaryColor: this.brandSecondary(),
      })
      .subscribe({
        next: () => {
          this.savingBrand.set(false);
          this.toast.success('Branding saved', 'Company logo and dynamic theme updated.');
        },
        error: (err) => {
          this.savingBrand.set(false);
          this.toast.error('Save failed', extractApiError(err).message);
        },
      });
  }

  refreshProfile(): void {
    this.authService.fetchProfile().subscribe({
      next: (profile) => {
        this.logoDataUrl.set(profile.logoDataUrl ?? '');
        this.brandPrimary.set(profile.brandPrimaryColor ?? DEFAULT_BRAND_PRIMARY);
        this.brandSecondary.set(profile.brandSecondaryColor ?? DEFAULT_BRAND_SECONDARY);
        this.toast.success('Profile synced', 'Latest roles, permissions, and branding loaded.');
      },
      error: (err) => this.toast.error('Sync failed', extractApiError(err).message),
    });
  }

  startMfa(): void {
    this.authService.enableMfa().subscribe({
      next: (setup) => {
        this.mfaSetup.set(setup);
        this.toast.info('MFA secret generated', 'Scan or enter secret in your authenticator app.');
      },
      error: (err) => this.toast.error('MFA setup failed', extractApiError(err).message),
    });
  }

  verifyMfa(): void {
    if (this.mfaForm.invalid) return;
    this.authService.verifyMfa(this.mfaForm.getRawValue()).subscribe({
      next: (msg) => {
        this.mfaSetup.set(null);
        this.mfaForm.reset();
        this.toast.success('MFA Active', msg);
      },
      error: (err) => this.toast.error('Verification failed', extractApiError(err).message),
    });
  }
}
