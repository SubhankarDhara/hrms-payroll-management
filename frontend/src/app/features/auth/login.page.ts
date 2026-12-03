import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService, extractApiError } from '../../core/services/toast.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <section class="brand-panel">
        <a routerLink="/" class="back-home">← Back to Home</a>

        <div class="brand-copy animate-rise">
          <span class="badge">Multi-Tenant HRMS &amp; Payroll</span>
          <h1>Welcome back to your HR command center.</h1>
          <p>
            Sign in with your organization tenant code to access Super Admin governance,
            HR &amp; Payroll operations, or Employee Self-Service.
          </p>

          <div class="floating-highlights">
            <div class="highlight-card float-1">
              <span class="dot green"></span>
              <div>
                <strong>JWT + Refresh Rotation</strong>
                <small>Tenant-isolated authentication &amp; TOTP MFA</small>
              </div>
            </div>
            <div class="highlight-card float-2">
              <span class="dot blue"></span>
              <div>
                <strong>Role-Based Portals</strong>
                <small>Auto-routes Super Admin, HR Admin &amp; Employees</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="form-panel">
        <div class="auth-card animate-card">
          <div class="mobile-home">
            <a routerLink="/">← Home</a>
            <a routerLink="/register">Create workspace</a>
          </div>

          <div class="auth-header">
            <span class="pill">Secure Sign In</span>
            <h2>Sign in to workspace</h2>
            <p>Enter your tenant code and work credentials.</p>
          </div>

          @if (errorMessage()) {
            <div class="alert-error animate-shake" role="alert">{{ errorMessage() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form" novalidate>
            <div class="form-field">
              <label for="tenantCode">Tenant / Workspace Code</label>
              <input
                id="tenantCode"
                type="text"
                formControlName="tenantCode"
                placeholder="e.g. ACME or PLATFORM"
                autocomplete="organization"
              />
              @if (form.controls.tenantCode.touched && form.controls.tenantCode.invalid) {
                <span class="field-error">Tenant code is required.</span>
              }
            </div>

            <div class="form-field">
              <label for="email">Work Email</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="you@company.in"
                autocomplete="email"
              />
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <span class="field-error">Please enter a valid work email.</span>
              }
            </div>

            <div class="form-field">
              <label for="password">Password</label>
              <div class="password-wrap">
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="••••••••"
                  autocomplete="current-password"
                />
                <button
                  type="button"
                  class="toggle-pw"
                  (click)="showPassword.set(!showPassword())"
                >
                  {{ showPassword() ? 'Hide' : 'Show' }}
                </button>
              </div>
              @if (form.controls.password.touched && form.controls.password.invalid) {
                <span class="field-error">Password is required.</span>
              }
            </div>

            @if (showMfaField()) {
              <div class="form-field mfa-reveal">
                <label for="mfaCode">6-Digit Authenticator Code (MFA)</label>
                <input
                  id="mfaCode"
                  type="text"
                  maxlength="6"
                  inputmode="numeric"
                  formControlName="mfaCode"
                  placeholder="123456"
                />
              </div>
            }

            <button type="submit" class="btn-primary submit-btn" [disabled]="submitting()">
              @if (submitting()) {
                <span class="spinner" aria-hidden="true"></span>
                Signing in...
              } @else {
                Sign In to Workspace →
              }
            </button>
          </form>

          <div class="dev-helper">
            <span>Bootstrapped SaaS Super Admin:</span>
            <button type="button" class="link-btn" (click)="fillSuperAdmin()">
              Fill PLATFORM Admin
            </button>
          </div>

          <div class="auth-links">
            <a routerLink="/forgot-password">Forgot password?</a>
            <a routerLink="/register">New organization? Start free trial →</a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .auth-shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1fr 1fr;
        background: #f8fafc;
      }
      .brand-panel {
        background: linear-gradient(145deg, #0f172a 0%, #1e293b 55%, #1d4ed8 100%);
        color: #f8fafc;
        padding: 2.25rem 3rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
      }
      .back-home {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        color: #cbd5e1;
        font-size: 0.86rem;
        font-weight: 600;
        width: fit-content;
      }
      .back-home:hover {
        color: #ffffff;
      }
      .brand-copy {
        margin: auto 0;
        max-width: 480px;
      }
      .badge {
        display: inline-block;
        padding: 0.28rem 0.72rem;
        border-radius: 999px;
        background: rgba(59, 130, 246, 0.22);
        border: 1px solid rgba(147, 197, 253, 0.35);
        color: #bfdbfe;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .brand-copy h1 {
        margin: 0.9rem 0 0.75rem;
        font-size: 2.15rem;
        line-height: 1.15;
      }
      .brand-copy p {
        margin: 0;
        color: #cbd5e1;
        line-height: 1.6;
        font-size: 0.96rem;
      }
      .floating-highlights {
        margin-top: 2rem;
        display: grid;
        gap: 0.85rem;
      }
      .highlight-card {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        padding: 0.9rem 1rem;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.55);
        border: 1px solid rgba(148, 163, 184, 0.2);
        backdrop-filter: blur(8px);
      }
      .float-1 {
        animation: floatCard 5s ease-in-out infinite;
      }
      .float-2 {
        animation: floatCard 6s ease-in-out 0.7s infinite;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 999px;
        flex-shrink: 0;
      }
      .dot.green {
        background: #34d399;
      }
      .dot.blue {
        background: #60a5fa;
      }
      .highlight-card strong {
        display: block;
        font-size: 0.88rem;
      }
      .highlight-card small {
        font-size: 0.76rem;
        color: #94a3b8;
      }
      .form-panel {
        display: grid;
        place-items: center;
        padding: 1.75rem;
      }
      .auth-card {
        width: 100%;
        max-width: 440px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 18px;
        padding: 2rem;
        box-shadow: 0 20px 45px rgba(15, 23, 42, 0.07);
      }
      .mobile-home {
        display: none;
        justify-content: space-between;
        font-size: 0.82rem;
        font-weight: 600;
        color: #2563eb;
        margin-bottom: 1rem;
      }
      .pill {
        display: inline-block;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #1d4ed8;
        background: #eff6ff;
        padding: 0.25rem 0.65rem;
        border-radius: 999px;
      }
      .auth-header h2 {
        margin: 0.7rem 0 0.25rem;
        font-size: 1.45rem;
      }
      .auth-header p {
        margin: 0 0 1.25rem;
        color: #64748b;
        font-size: 0.88rem;
      }
      .auth-form {
        display: grid;
        gap: 0.95rem;
      }
      .submit-btn {
        width: 100%;
        padding: 0.72rem;
        margin-top: 0.25rem;
      }
      .dev-helper {
        margin-top: 1rem;
        padding: 0.65rem 0.8rem;
        border-radius: 10px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.78rem;
        color: #475569;
      }
      .link-btn {
        border: none;
        background: transparent;
        color: #2563eb;
        font-weight: 600;
        cursor: pointer;
        padding: 0;
      }
      .auth-links {
        margin-top: 1.15rem;
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 0.5rem;
        font-size: 0.82rem;
        color: #2563eb;
        font-weight: 600;
      }
      .mfa-reveal {
        animation: hrmsRiseIn 0.25s ease both;
      }

      @keyframes floatCard {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-5px);
        }
      }

      @media (max-width: 900px) {
        .auth-shell {
          grid-template-columns: 1fr;
        }
        .brand-panel {
          display: none;
        }
        .mobile-home {
          display: flex;
        }
      }
    `,
  ],
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly showMfaField = signal(false);
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    tenantCode: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    mfaCode: [''],
  });

  fillSuperAdmin(): void {
    this.form.patchValue({
      tenantCode: 'PLATFORM',
      email: 'superadmin@hrms.local',
      password: 'Admin@12345',
    });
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
      .login({
        tenantCode: raw.tenantCode.trim().toUpperCase(),
        email: raw.email.trim(),
        password: raw.password,
        mfaCode: raw.mfaCode.trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.toast.success('Welcome back', `Signed in as ${res.user.fullName}`);
          void this.router.navigate([this.authService.defaultLandingRoute()]);
        },
        error: (err) => {
          this.submitting.set(false);
          const parsed = extractApiError(err);
          this.errorMessage.set(parsed.message);
          if (parsed.message.toLowerCase().includes('mfa')) {
            this.showMfaField.set(true);
          }
        },
      });
  }
}
