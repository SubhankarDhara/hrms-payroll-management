import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { PlanSummary } from '../../core/models/saas.model';
import { SaasApiService } from '../../core/services/saas-api.service';
import { InrCurrencyPipe } from '../../shared/pipes/inr-currency.pipe';

interface ShowcaseTab {
  id: 'payroll' | 'attendance' | 'recruitment' | 'ess';
  label: string;
  badge: string;
  title: string;
  description: string;
  metrics: { label: string; value: string }[];
  highlights: string[];
}

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, InrCurrencyPipe],
  template: `
    <div class="landing">
      <div class="bg-orb orb-1" aria-hidden="true"></div>
      <div class="bg-orb orb-2" aria-hidden="true"></div>

      <header class="navbar">
        <div class="nav-inner">
          <a routerLink="/" class="brand">
            <span class="brand-mark">HR</span>
            <span class="brand-text">HRMS<span>Payroll</span></span>
          </a>

          <nav class="nav-links">
            <a href="#modules">Modules</a>
            <a href="#portals">3 Portals</a>
            <a href="#pricing">Pricing</a>
          </nav>

          <div class="nav-actions">
            @if (authService.isAuthenticated()) {
              <a [routerLink]="authService.defaultLandingRoute()" class="btn-primary">
                Open Workspace →
              </a>
            } @else {
              <a routerLink="/login" class="btn-ghost">Sign In</a>
              <a routerLink="/register" class="btn-primary">Start Free Trial</a>
            }
          </div>
        </div>
      </header>

      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy animate-rise">
            <span class="hero-pill">
              <span class="pulse-dot"></span>
              Built for Indian SMEs, Startups & Multi-Branch Enterprises
            </span>
            <h1>
              Hire, Track, Pay &amp; Empower —
              <span class="gradient-text">One Unified HRMS</span>
            </h1>
            <p class="hero-sub">
              Multi-tenant HR &amp; Payroll SaaS with automated Indian PF, ESI, PT &amp; TDS payroll runs,
              biometric/GPS attendance, configurable leave policies, ATS recruitment, and Employee Self-Service.
            </p>

            <div class="hero-cta">
              <a routerLink="/register" class="btn-primary btn-lg">Create Organization Workspace</a>
              <a routerLink="/login" class="btn-outline btn-lg">Sign In to Existing Tenant</a>
            </div>

            <div class="trust-row">
              <div><strong>18 Modules</strong><span>End-to-end lifecycle</span></div>
              <div><strong>3 Portals</strong><span>Super Admin · HR · ESS</span></div>
              <div><strong>14-Day Trial</strong><span>No card required</span></div>
            </div>
          </div>

          <div class="hero-visual animate-float">
            <div class="preview-card">
              <div class="preview-header">
                <div class="dots"><span></span><span></span><span></span></div>
                <span class="preview-title">Live Workspace Preview · ACME</span>
                <span class="live-tag">LIVE</span>
              </div>

              <div class="preview-tabs">
                @for (tab of showcaseTabs; track tab.id) {
                  <button
                    type="button"
                    class="preview-tab"
                    [class.active]="activeTabId() === tab.id"
                    (click)="activeTabId.set(tab.id)"
                  >
                    {{ tab.label }}
                  </button>
                }
              </div>

              @if (activeTab(); as tab) {
                <div class="preview-body" [attr.data-tab]="tab.id">
                  <span class="module-badge">{{ tab.badge }}</span>
                  <h3>{{ tab.title }}</h3>
                  <p>{{ tab.description }}</p>

                  <div class="mini-metrics">
                    @for (m of tab.metrics; track m.label) {
                      <div class="mini-metric">
                        <span>{{ m.label }}</span>
                        <strong>{{ m.value }}</strong>
                      </div>
                    }
                  </div>

                  <ul class="mini-list">
                    @for (h of tab.highlights; track h) {
                      <li>✓ {{ h }}</li>
                    }
                  </ul>
                </div>
              }
            </div>
          </div>
        </div>
      </section>

      <section id="modules" class="section">
        <div class="section-head">
          <span class="section-tag">Complete Product Suite</span>
          <h2>Everything your HR &amp; Finance teams need</h2>
          <p>Modular architecture spanning the complete employee lifecycle from candidate offer to Full &amp; Final settlement.</p>
        </div>

        <div class="feature-grid">
          @for (item of modules; track item.title; let idx = $index) {
            <article class="feature-card" [style.animation-delay.ms]="idx * 50">
              <div class="feature-icon">{{ item.icon }}</div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
            </article>
          }
        </div>
      </section>

      <section id="portals" class="section portals-band">
        <div class="section-head">
          <span class="section-tag">Role-Based Experiences</span>
          <h2>Three tailored portals in one SaaS platform</h2>
        </div>

        <div class="portal-cards">
          <div class="portal-card">
            <span class="portal-role">SaaS Super Admin</span>
            <h3>Platform &amp; Tenant Governance</h3>
            <p>Approve new organizations, monitor trials, suspend or activate workspaces, manage plans, and inspect immutable audit logs.</p>
          </div>
          <div class="portal-card featured">
            <span class="portal-role">Company Admin &amp; HR</span>
            <h3>Operations, Attendance &amp; Payroll</h3>
            <p>Manage multi-company branches, employee lifecycle, ATS pipeline, shifts, leave approvals, and statutory Indian payroll runs.</p>
          </div>
          <div class="portal-card">
            <span class="portal-role">Employee Self-Service</span>
            <h3>Daily Check-In, Leave &amp; Payslips</h3>
            <p>Empower employees to punch in/out, apply for leave, check holidays, submit expenses, and download monthly payslips.</p>
          </div>
        </div>
      </section>

      <section id="pricing" class="section">
        <div class="section-head">
          <span class="section-tag">Transparent INR Pricing</span>
          <h2>Plans that scale with your headcount</h2>
          <div class="billing-toggle">
            <button
              type="button"
              [class.active]="billingCycle() === 'MONTHLY'"
              (click)="billingCycle.set('MONTHLY')"
            >
              Monthly
            </button>
            <button
              type="button"
              [class.active]="billingCycle() === 'ANNUAL'"
              (click)="billingCycle.set('ANNUAL')"
            >
              Annual <span>Save ~17%</span>
            </button>
          </div>
        </div>

        <div class="pricing-grid">
          @for (plan of plans(); track plan.code) {
            <div class="price-card" [class.popular]="plan.code === 'GROWTH'">
              <div class="price-top">
                <span class="plan-name">{{ plan.name }}</span>
                @if (plan.code === 'GROWTH') {
                  <span class="popular-pill">Most Popular</span>
                }
              </div>
              <p class="plan-desc">{{ plan.description }}</p>

              <div class="plan-amount">
                @if (plan.custom) {
                  <strong>Custom</strong>
                } @else if (billingCycle() === 'MONTHLY') {
                  <strong>{{ plan.monthlyPrice | inr }}</strong><span>/month</span>
                } @else {
                  <strong>{{ plan.annualPrice | inr }}</strong><span>/year</span>
                }
              </div>

              <div class="plan-meta">
                <span>Up to {{ plan.employeeLimit ?? 'Unlimited' }} employees</span>
                <span>{{ plan.trialDays }}-day free trial</span>
              </div>

              <a
                routerLink="/register"
                [queryParams]="{ plan: plan.code, cycle: billingCycle() }"
                class="btn-primary plan-btn"
              >
                Choose {{ plan.name }}
              </a>
            </div>
          }
        </div>
      </section>

      <footer class="footer">
        <div class="footer-inner">
          <div>
            <strong>HRMS &amp; Payroll SaaS</strong>
            <p>Multi-tenant HR, Attendance, Recruitment &amp; Indian Statutory Payroll Platform.</p>
          </div>
          <div class="footer-links">
            <a routerLink="/login">Sign In</a>
            <a routerLink="/register">Create Workspace</a>
            <a routerLink="/forgot-password">Reset Password</a>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class LandingPage implements OnInit {
  readonly authService = inject(AuthService);
  private readonly saasApi = inject(SaasApiService);

  readonly billingCycle = signal<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  readonly activeTabId = signal<ShowcaseTab['id']>('payroll');

  readonly showcaseTabs: ShowcaseTab[] = [
    {
      id: 'payroll',
      label: 'Payroll',
      badge: 'Indian Statutory Engine',
      title: 'One-click Monthly Payroll & Payslips',
      description: 'Automated Basic, HRA, PF, ESI, Professional Tax & TDS calculation with immutable approval stages.',
      metrics: [
        { label: 'Net Bank Payout', value: '₹5,93,441' },
        { label: 'Employees Processed', value: '5 / 5' },
      ],
      highlights: ['Effective-dated salary structures', 'Bank transfer & CSV statutory exports'],
    },
    {
      id: 'attendance',
      label: 'Attendance',
      badge: 'Time & Leave Engine',
      title: 'Web, Biometric & GPS Attendance',
      description: 'Track daily check-ins, overtime, shift rosters, and configurable multi-level leave approvals.',
      metrics: [
        { label: 'Present Today', value: '94.2%' },
        { label: 'Pending Regularizations', value: '1' },
      ],
      highlights: ['Fixed, rotational, night & flexible shifts', 'Custom CL, SL & Earned Leave policies'],
    },
    {
      id: 'recruitment',
      label: 'ATS',
      badge: 'Hiring Pipeline',
      title: 'Requisition to Offer Letter',
      description: 'Move candidates seamlessly across Screening, Technical, HR Rounds, Offer Released, and Onboarding.',
      metrics: [
        { label: 'Open Requisitions', value: '3' },
        { label: 'Active Candidates', value: '35' },
      ],
      highlights: ['Structured interview scorecards', 'Seamless conversion to onboarding checklist'],
    },
    {
      id: 'ess',
      label: 'ESS Portal',
      badge: 'Employee Self-Service',
      title: 'Zero-friction Employee Experience',
      description: 'Employees clock in, apply for leave, upload tax proofs, and download payslips on any device.',
      metrics: [
        { label: 'Leave Balance', value: '41 Days' },
        { label: 'Latest Payslip', value: 'Nov 2026' },
      ],
      highlights: ['Instant PDF/Print payslips', 'Transparent holiday & approval tracking'],
    },
  ];

  readonly activeTab = computed(
    () => this.showcaseTabs.find((t) => t.id === this.activeTabId()) ?? this.showcaseTabs[0],
  );

  readonly modules = [
    { icon: '🏢', title: 'Multi-Company & Branches', desc: 'Manage multiple legal entities, GST/PF registrations, departments, and holiday calendars under one tenant.' },
    { icon: '👥', title: 'Employee 360° Lifecycle', desc: 'Onboarding, probation confirmation, transfers, promotions, documents, and Full & Final separation.' },
    { icon: '🕒', title: 'Attendance, Shifts & Leave', desc: 'Web/biometric/GPS punches, rotational/night shifts, regularization workflows, and custom leave accrual.' },
    { icon: '💰', title: 'Indian Payroll & Compliance', desc: 'Effective-dated CTC structures, PF, ESI, PT, TDS, overtime, reimbursements, and payslip generation.' },
    { icon: '🎯', title: 'Recruitment & Performance', desc: 'End-to-end ATS pipeline plus OKR/KPI goal setting, self-reviews, and manager appraisals.' },
    { icon: '🔐', title: 'Tenant Isolation & TOTP MFA', desc: 'JWT refresh token rotation, granular RBAC permissions, audit logs, and TOTP two-factor security.' },
  ];

  readonly plans = signal<PlanSummary[]>([
    { id: 1, code: 'STARTER', name: 'Starter', description: 'Core HR, Leave & Attendance for early-stage teams up to 20 employees', monthlyPrice: 999, annualPrice: 9990, currency: 'INR', employeeLimit: 20, trialDays: 14, custom: false },
    { id: 2, code: 'GROWTH', name: 'Growth', description: 'Adds Payroll, Statutory Reports & Notifications for teams up to 50 employees', monthlyPrice: 2499, annualPrice: 24990, currency: 'INR', employeeLimit: 50, trialDays: 14, custom: false },
    { id: 3, code: 'BUSINESS', name: 'Business', description: 'Adds Recruitment (ATS), Performance & Approval Workflows up to 150 employees', monthlyPrice: 4999, annualPrice: 49990, currency: 'INR', employeeLimit: 150, trialDays: 14, custom: false },
    { id: 4, code: 'ENTERPRISE', name: 'Enterprise', description: 'Multi-company, advanced RBAC security & custom integrations', monthlyPrice: 0, annualPrice: 0, currency: 'INR', employeeLimit: null, trialDays: 30, custom: true },
  ]);

  ngOnInit(): void {
    this.saasApi.getPlans().subscribe({
      next: (list) => {
        if (list.length) this.plans.set(list);
      },
      error: () => {
        // Default seeded plans stay visible when backend is offline
      },
    });
  }
}
