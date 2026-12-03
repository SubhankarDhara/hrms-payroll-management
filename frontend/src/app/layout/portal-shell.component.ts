import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { RoleNames } from '../core/constants/permissions';
import { NavSection } from './nav-models';

@Component({
  selector: 'app-portal-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell" [class.sidebar-collapsed]="!mobileNavOpen()">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-logo-row">
            @if (user()?.logoDataUrl) {
              <img [src]="user()!.logoDataUrl" alt="Company logo" class="company-logo" />
            } @else {
              <div class="company-monogram" aria-hidden="true">{{ companyMonogram() }}</div>
            }
            <div class="brand-meta">
              <div class="brand-name-sm" [title]="companyDisplayName()">{{ companyDisplayName() }}</div>
              <div class="brand-sub">{{ user()?.tenantCode ?? portalTitle() }}</div>
            </div>
          </div>
        </div>

        <nav class="nav-scroll">
          @for (section of visibleSections(); track section.title) {
            <div class="nav-group">
              <div class="nav-section-title">{{ section.title }}</div>
              @for (item of section.items; track item.route) {
                <a
                  class="nav-link"
                  [routerLink]="item.route"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: item.route.endsWith('dashboard') }"
                  (click)="mobileNavOpen.set(false)"
                >
                  <span class="nav-left">
                    <span class="nav-dot" aria-hidden="true"></span>
                    <span>{{ item.label }}</span>
                  </span>
                  <span class="nav-right">
                    @if (item.badge) {
                      <span class="nav-badge">{{ item.badge }}</span>
                    }
                    <span class="nav-chevron" aria-hidden="true">›</span>
                  </span>
                </a>
              }
            </div>
          }
        </nav>

        <div class="sidebar-footer">
          @if (showPortalSwitcher()) {
            @if (!isEmployeePortal()) {
              <a routerLink="/employee/dashboard" class="switch-link">Employee Self-Service</a>
            } @else {
              <a routerLink="/app/dashboard" class="switch-link">Company Admin Portal</a>
            }
          }
          <button type="button" class="logout-btn" (click)="logout()">Sign Out</button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button
              type="button"
              class="icon-tool-btn"
              aria-label="Toggle navigation"
              (click)="mobileNavOpen.set(!mobileNavOpen())"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <span class="portal-pill">{{ portalBadge() }}</span>
          </div>

          <div class="topbar-right">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input
                type="search"
                placeholder="Search anything..."
                [value]="quickSearch()"
                (input)="quickSearch.set($any($event.target).value)"
                (keydown.enter)="jumpSearch()"
              />
            </div>

            <button type="button" class="icon-tool-btn" title="Notifications" (click)="showAlerts.set(!showAlerts())">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              <span class="bell-dot"></span>
            </button>

            <a [routerLink]="isEmployeePortal() ? '/employee/profile' : '/app/settings'" class="icon-tool-btn" title="Settings &amp; Branding">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
            </a>

            <div class="user-chip" [title]="user()?.email ?? ''">
              <div class="user-avatar">{{ initials() }}</div>
              <div class="user-meta">
                <strong>{{ user()?.fullName }}</strong>
                <small>{{ primaryRole() }}</small>
              </div>
            </div>
          </div>
        </header>

        @if (showAlerts()) {
          <div class="alerts-popover card" (click)="showAlerts.set(false)">
            <strong>Recent Workspace Alerts</strong>
            <p>3 leave approvals and 1 attendance regularization pending review.</p>
            <p>November 2026 payroll run finalized &amp; payslips published.</p>
          </div>
        }

        <main class="content portal-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .shell { display: grid; grid-template-columns: 236px 1fr; min-height: 100vh; background: #f6f8fa; }
      .sidebar { background: #fff; color: #374151; display: flex; flex-direction: column; border-right: 1px solid #e5e7eb; position: sticky; top: 0; height: 100vh; }
      .brand { padding: 0.78rem 0.9rem; border-bottom: 1px solid #f1f5f9; }
      .brand-logo-row { display: flex; align-items: center; gap: 0.6rem; }
      .company-logo { width: 40px; height: 40px; border-radius: 10px; object-fit: contain; background: #ffffff; border: 1px solid #e5e7eb; padding: 3px; flex-shrink: 0; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05); }
      .company-monogram { width: 40px; height: 40px; border-radius: 10px; background: var(--brand-gradient, var(--brand-primary)); color: #ffffff; display: grid; place-items: center; font-weight: 800; font-size: 0.85rem; letter-spacing: 0.03em; flex-shrink: 0; box-shadow: 0 4px 10px var(--brand-ring); }
      .brand-meta { min-width: 0; flex: 1; }
      .brand-name-sm { font-weight: 800; font-size: 0.86rem; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25; }
      .brand-sub { font-size: 0.62rem; color: #6b7280; letter-spacing: 0.07em; margin-top: 0.14rem; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .nav-scroll { flex: 1; overflow-y: auto; padding: 0.6rem; }
      .nav-group { margin-bottom: 0.7rem; }
      .nav-section-title { font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: #9ca3af; padding: 0.22rem 0.55rem; }
      .nav-link { display: flex; align-items: center; justify-content: space-between; height: 36px; padding: 0 0.7rem; border-radius: 8px; font-size: 0.78rem; font-weight: 500; color: #374151; margin-bottom: 0.12rem; transition: all 0.15s ease; }
      .nav-left, .nav-right { display: inline-flex; align-items: center; gap: 0.48rem; }
      .nav-dot { width: 6px; height: 6px; border-radius: 999px; background: #9ca3af; }
      .nav-chevron { font-size: 0.9rem; color: #9ca3af; }
      .nav-link:hover { background: var(--brand-soft); color: var(--brand-primary-hover); transform: translateX(2px); }
      .nav-link:hover .nav-dot { background: var(--brand-primary); }
      .nav-link.active { background: var(--brand-gradient, var(--brand-primary)); color: #fff; font-weight: 600; box-shadow: 0 4px 12px var(--brand-ring); }
      .nav-link.active .nav-dot, .nav-link.active .nav-chevron { color: #fff; background: #fff; }
      .nav-link.active .nav-chevron { background: transparent; }
      .nav-badge { background: #ef4444; color: #fff; padding: 0.08rem 0.42rem; border-radius: 999px; font-size: 0.65rem; font-weight: 700; }
      .sidebar-footer { padding: 0.65rem; border-top: 1px solid #f1f5f9; display: grid; gap: 0.4rem; }
      .switch-link, .logout-btn { width: 100%; height: 36px; border-radius: 8px; font-size: 0.76rem; font-weight: 600; display: grid; place-items: center; cursor: pointer; }
      .switch-link { background: var(--brand-accent-soft); border: 1px solid var(--brand-accent-border); color: var(--brand-secondary); }
      .logout-btn { border: 1px solid #e5e7eb; background: #fff; color: #374151; }
      .logout-btn:hover { background: #fff1f2; border-color: #fecdd3; color: #e11d48; }
      .main-area { display: flex; flex-direction: column; min-width: 0; position: relative; }
      .content { padding: 1rem 1.2rem; flex: 1; }
      @media (max-width: 960px) {
        .shell { grid-template-columns: 1fr; }
        .sidebar { position: fixed; left: 0; top: 0; bottom: 0; width: 240px; z-index: 100; transition: transform 0.2s ease; }
        .shell.sidebar-collapsed .sidebar { transform: translateX(-100%); }
      }
    `,
  ],
})
export class PortalShellComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly portalTitle = input.required<string>();
  readonly portalBadge = input.required<string>();
  readonly sections = input.required<NavSection[]>();
  readonly isEmployeePortal = input<boolean>(false);

  readonly mobileNavOpen = signal(false);
  readonly showAlerts = signal(false);
  readonly quickSearch = signal('');
  readonly user = this.authService.user;

  readonly companyDisplayName = computed(
    () => this.user()?.tenantName || this.user()?.tenantCode || this.portalTitle(),
  );

  readonly companyMonogram = computed(() => {
    const raw = this.companyDisplayName().replace(/[^a-zA-Z0-9 ]+/g, ' ').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return raw.slice(0, 2).toUpperCase() || 'HR';
  });

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.authService.fetchProfile().subscribe({ error: () => {} });
    }
  }

  readonly visibleSections = computed(() =>
    this.sections()
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (item) => !item.permissions?.length || this.authService.hasAnyPermission(item.permissions),
        ),
      }))
      .filter((sec) => sec.items.length > 0),
  );

  readonly showPortalSwitcher = computed(() => {
    const u = this.user();
    if (!u) return false;
    return !u.roles.includes(RoleNames.SUPER_ADMIN) && !this.authService.isEmployeeOnly();
  });

  readonly primaryRole = computed(() => this.user()?.roles[0]?.replace(/_/g, ' ') ?? 'User');

  readonly initials = computed(() => {
    const name = this.user()?.fullName ?? 'AD';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  });

  jumpSearch(): void {
    const q = this.quickSearch().trim().toLowerCase();
    if (!q) return;
    for (const sec of this.visibleSections()) {
      const match = sec.items.find((i) => i.label.toLowerCase().includes(q));
      if (match) {
        void this.router.navigate([match.route]);
        this.quickSearch.set('');
        return;
      }
    }
  }

  logout(): void {
    this.authService.logout(true).subscribe();
  }
}
