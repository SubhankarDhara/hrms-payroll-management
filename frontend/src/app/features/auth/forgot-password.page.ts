import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService, extractApiError } from '../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card animate-rise">
        <div class="top-links">
          <a routerLink="/">← Home</a>
          <a routerLink="/login">Sign In</a>
        </div>

        <div class="tabs-row">
          <button
            type="button"
            class="tab-btn"
            [class.active]="mode() === 'forgot'"
            (click)="mode.set('forgot')"
          >
            Forgot Password
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="mode() === 'reset'"
            (click)="mode.set('reset')"
          >
            Reset Password
          </button>
          <button
            type="button"
            class="tab-btn"
            [class.active]="mode() === 'verify'"
            (click)="mode.set('verify')"
          >
            Verify Email
          </button>
        </div>

        @if (statusMessage()) {
          <div class="alert-info">{{ statusMessage() }}</div>
        }

        @switch (mode()) {
          @case ('forgot') {
            <form [formGroup]="forgotForm" (ngSubmit)="submitForgot()" class="stack">
              <div class="form-field">
                <label>Tenant Code</label>
                <input type="text" formControlName="tenantCode" placeholder="ACME" />
              </div>
              <div class="form-field">
                <label>Email</label>
                <input type="email" formControlName="email" placeholder="user@acme.in" />
              </div>
              <button type="submit" class="btn-primary">Send Reset Link</button>
            </form>
          }
          @case ('reset') {
            <form [formGroup]="resetForm" (ngSubmit)="submitReset()" class="stack">
              <div class="form-field">
                <label>Reset Token</label>
                <input type="text" formControlName="token" placeholder="Paste reset token" />
              </div>
              <div class="form-field">
                <label>New Password (min 8 chars)</label>
                <input type="password" formControlName="newPassword" placeholder="NewStrong@123" />
              </div>
              <button type="submit" class="btn-primary">Update Password</button>
            </form>
          }
          @case ('verify') {
            <form [formGroup]="verifyForm" (ngSubmit)="submitVerify()" class="stack">
              <div class="form-field">
                <label>Email Verification Token</label>
                <input type="text" formControlName="token" placeholder="Paste verification token" />
              </div>
              <button type="submit" class="btn-primary">Verify Email</button>
            </form>
          }
        }
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 1.5rem;
        background: radial-gradient(circle at top right, #dbeafe, #f1f5f9 60%);
      }
      .auth-card {
        width: 100%;
        max-width: 480px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 18px;
        padding: 1.75rem;
        box-shadow: 0 20px 45px rgba(15, 23, 42, 0.08);
      }
      .top-links {
        display: flex;
        justify-content: space-between;
        font-size: 0.84rem;
        font-weight: 600;
        color: #2563eb;
        margin-bottom: 1rem;
      }
      .stack {
        display: grid;
        gap: 0.9rem;
      }
      .alert-info {
        background: #eff6ff;
        color: #1e3a8a;
        border: 1px solid #bfdbfe;
        border-radius: 10px;
        padding: 0.65rem 0.85rem;
        font-size: 0.84rem;
        margin-bottom: 1rem;
      }
    `,
  ],
})
export class ForgotPasswordPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'forgot' | 'reset' | 'verify'>('forgot');
  readonly statusMessage = signal('');

  readonly forgotForm = this.fb.nonNullable.group({
    tenantCode: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  readonly resetForm = this.fb.nonNullable.group({
    token: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly verifyForm = this.fb.nonNullable.group({
    token: ['', Validators.required],
  });

  submitForgot(): void {
    if (this.forgotForm.invalid) return;
    this.authService.forgotPassword(this.forgotForm.getRawValue()).subscribe({
      next: (msg) => {
        this.statusMessage.set(msg);
        this.toast.info('Reset requested', msg);
      },
      error: (err) => this.toast.error('Request failed', extractApiError(err).message),
    });
  }

  submitReset(): void {
    if (this.resetForm.invalid) return;
    this.authService.resetPassword(this.resetForm.getRawValue()).subscribe({
      next: (msg) => {
        this.statusMessage.set(msg);
        this.toast.success('Password updated', msg);
      },
      error: (err) => this.toast.error('Reset failed', extractApiError(err).message),
    });
  }

  submitVerify(): void {
    if (this.verifyForm.invalid) return;
    this.authService.verifyEmail(this.verifyForm.getRawValue()).subscribe({
      next: (msg) => {
        this.statusMessage.set(msg);
        this.toast.success('Email verified', msg);
      },
      error: (err) => this.toast.error('Verification failed', extractApiError(err).message),
    });
  }
}
