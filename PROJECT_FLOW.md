# HRMS & Payroll SaaS — Complete Project Flow & Architecture Guide

This guide explains how the **HRMS & Payroll Multi-Tenant SaaS** application works end to end across the **Angular 22** frontend (`localhost:4500`), **Java 17 + Spring Boot 3.4.4** backend (`localhost:8010`), and **MySQL 8.4 + Flyway** database (`hrms_payroll`).

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    Browser["Browser (http://localhost:4500)"] --> Proxy["Angular Dev Proxy / Nginx (/api -> :8010)"]
    Browser --> Theme["ThemeService (Dynamic CSS Vars)"]
    Browser --> Store["HrWorkspaceStore (Client HR/Payroll Signals)"]
    Proxy --> Security["Spring Security + JwtAuthenticationFilter"]
    Security --> Controllers["REST Controllers (/api/v1/*)"]
    Controllers --> Services["Spring Services + AuditService"]
    Services --> Repos["Spring Data JPA Repositories"]
    Repos --> MySQL["MySQL (hrms_payroll) + Flyway V1-V4"]
```

### Runtime Ports & Services

| Layer | Technology | Port / Location | Purpose |
| --- | --- | --- | --- |
| Frontend SPA | Angular 22 (standalone + signals) | `4500` ([angular.json](file:///d:/HRMS-PAYROLL/frontend/angular.json#L61-L66)) | Landing, Auth, Super Admin, Company Admin & ESS portals |
| API Proxy | Angular CLI proxy / Docker Nginx | `/api` → `http://localhost:8010` ([proxy.conf.json](file:///d:/HRMS-PAYROLL/frontend/proxy.conf.json)) | Forwards frontend `/api/*` calls to Spring Boot |
| Backend API | Java 17 + Spring Boot 3.4.4 | `8010` ([application.yml](file:///d:/HRMS-PAYROLL/backend/src/main/resources/application.yml#L34-L35)) | Auth, JWT, RBAC, Multi-Tenant SaaS, Branding, Subscriptions |
| Database | MySQL 8.4 + Flyway (`V1`–`V4`) | `3306` / DB `hrms_payroll` (`root`/`root`) | Persistent multi-tenant tables, users, roles, audit logs |
| Cache / Infra | Redis 7 + Docker Compose | `6379` ([docker-compose.yml](file:///d:/HRMS-PAYROLL/docker-compose.yml)) | Full containerized stack (`mysql`, `redis`, `backend`, `frontend`) |

---

## 2. Project Directory Map

### Backend ([HrmsApplication.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/HrmsApplication.java))
- `config/`: [SecurityConfig.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/config/SecurityConfig.java), [PlatformBootstrapRunner.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/config/PlatformBootstrapRunner.java), [JpaAuditingConfig.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/config/JpaAuditingConfig.java), [OpenApiConfig.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/config/OpenApiConfig.java)
- `auth/`: [AuthController.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/auth/AuthController.java), [AuthService.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/auth/AuthService.java), [AuthDtos.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/auth/AuthDtos.java), [TotpService.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/auth/TotpService.java), token/history entities
- `security/`: [JwtAuthenticationFilter.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/security/JwtAuthenticationFilter.java), [JwtService.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/security/JwtService.java), [CustomUserDetailsService.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/security/CustomUserDetailsService.java), [TenantContext.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/security/TenantContext.java), [SecurityUtils.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/security/SecurityUtils.java)
- `tenant/` & `subscription/`: [SuperAdminTenantController.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/tenant/SuperAdminTenantController.java), [SubscriptionController.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/subscription/SubscriptionController.java), [Tenant.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/tenant/Tenant.java)
- `role/` & `permission/`: [TenantRoleBootstrapService.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/role/TenantRoleBootstrapService.java), `Role`, `Permission`, `UserRole`
- `company/`, `branch/`, `department/`, `designation/`: Organization hierarchy JPA entities & repositories
- `audit/` & `exception/`: [AuditService.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/audit/AuditService.java), [GlobalExceptionHandler.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/exception/GlobalExceptionHandler.java)
- `db/migration/`: Flyway SQL scripts `V1` through `V4`

### Frontend ([app.routes.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/app.routes.ts))
- `core/auth/`: [auth.service.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/auth/auth.service.ts)
- `core/guards/`: [auth.guards.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/guards/auth.guards.ts) (`authGuard`, `guestGuard`, `superAdminGuard`, `permissionGuard`)
- `core/interceptors/`: [auth.interceptor.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/interceptors/auth.interceptor.ts)
- `core/services/`: [saas-api.service.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/saas-api.service.ts), [theme.service.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/theme.service.ts), [toast.service.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/toast.service.ts), [hr-workspace.store.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/hr-workspace.store.ts)
- `layout/`: [portal-shell.component.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/layout/portal-shell.component.ts) + 3 portal wrappers (`AdminLayoutComponent`, `EmployeeLayoutComponent`, `SuperAdminLayoutComponent`)
- `features/`: Lazy-loaded standalone pages for Landing, Auth, Super Admin, Company Admin modules, Settings, and ESS
- `shared/`: `DynamicDataTableComponent`, `FormModalComponent`, `ConfirmationDialogComponent`, `ApprovalDialogComponent`, `ActionIconButtonComponent`, `ExportMenuComponent` (CSV/Excel/PDF), SVG `charts.component.ts`, `ToastContainerComponent`

---

## 3. Startup & Bootstrapping Flow

### Backend Startup (`HrmsApplication.main`)
1. Spring Boot loads [application.yml](file:///d:/HRMS-PAYROLL/backend/src/main/resources/application.yml) (`dev` profile by default, MySQL `jdbc:mysql://localhost:3306/hrms_payroll?createDatabaseIfNotExist=true`).
2. **Flyway** executes pending migrations in order:
   - `V1`: Core SaaS, Tenant, Subscription, Auth, RBAC, Token & Audit tables ([V1__init_saas_and_auth.sql](file:///d:/HRMS-PAYROLL/backend/src/main/resources/db/migration/V1__init_saas_and_auth.sql)).
   - `V2`: `companies`, `locations`, `branches`, `departments`, `designations`, `work_calendars`, `holidays` ([V2__init_organization_tables.sql](file:///d:/HRMS-PAYROLL/backend/src/main/resources/db/migration/V2__init_organization_tables.sql)).
   - `V3`: Default plans (`STARTER`, `GROWTH`, `BUSINESS`, `ENTERPRISE`) and granular permissions ([V3__seed_plans_and_permissions.sql](file:///d:/HRMS-PAYROLL/backend/src/main/resources/db/migration/V3__seed_plans_and_permissions.sql)).
   - `V4`: Adds `logo_data_url`, `brand_primary_color`, `brand_secondary_color` to `tenants` ([V4__add_tenant_branding.sql](file:///d:/HRMS-PAYROLL/backend/src/main/resources/db/migration/V4__add_tenant_branding.sql)).
3. Hibernate validates entity mappings (`ddl-auto: validate`).
4. [PlatformBootstrapRunner](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/config/PlatformBootstrapRunner.java) idempotently seeds the `PLATFORM` tenant, `SUPER_ADMIN` role (with all permissions), and default Super Admin login (`superadmin@hrms.local` / `Admin@12345`).

### Frontend Startup ([app.config.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/app.config.ts))
1. Registers `provideRouter(routes)` and `provideHttpClient(withInterceptors([authInterceptor]))`.
2. [AuthService](file:///d:/HRMS-PAYROLL/frontend/src/app/core/auth/auth.service.ts#L37-L42) reads `hrms_access_token`, `hrms_refresh_token`, and `hrms_user_profile` from `localStorage`.
3. If an existing user session is present, `ThemeService.applyBrandTheme(...)` immediately applies that company's stored colors before the portal renders.

---

## 4. End-to-End Request Lifecycle (Auth, JWT, Tenant Isolation & Refresh)

```mermaid
sequenceDiagram
    participant U as User / Angular Page
    participant I as authInterceptor
    participant F as JwtAuthenticationFilter
    participant S as Spring Controller / Service
    participant DB as MySQL

    U->>I: HTTP Request (/api/v1/...)
    I->>F: Attach Authorization Bearer accessToken
    F->>F: Parse JWT claims (userId, tenantId)
    F->>DB: Load user + roles + permissions
    F->>F: Set TenantContext & SecurityContext
    F->>S: Execute endpoint (@PreAuthorize check)
    alt Access Token Expired (401)
        S-->>I: 401 Unauthorized
        I->>S: POST /api/v1/auth/refresh
        S->>DB: Rotate refresh_token (reuse detection)
        S-->>I: New accessToken + refreshToken + UserProfile
        I->>S: Retry original request
    end
    S-->>U: ApiResponse<T>
```

### Security & Multi-Tenancy Rules ([SecurityConfig.java](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/config/SecurityConfig.java))
- **Public routes**: `/api/v1/auth/register`, `/login`, `/refresh`, `/forgot-password`, `/reset-password`, `/verify-email`, `/api/v1/subscriptions/plans`, `/actuator/health`, `/swagger-ui/**`, `/v3/api-docs/**`.
- **Authenticated routes**: Every other endpoint requires a valid Bearer JWT.
- **Tenant scoping**: `TenantContext.setTenantId(tenantId)` binds the tenant from the verified JWT (never from client headers) and is cleared in a `finally` block after each request.
- **Role/Permission enforcement**: `@EnableMethodSecurity` checks `@PreAuthorize` authorities populated by [CustomUserDetailsService](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/security/CustomUserDetailsService.java) (e.g., `ORG_EDIT`, `SETTINGS_EDIT`, `PLATFORM_TENANT_VIEW`).

---

## 5. Core User Journeys

### A. Organization Registration + Logo Branding Flow
1. User opens `/register` ([register.page.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/features/auth/register.page.ts)).
2. Optional logo upload triggers [ThemeService.processLogoFile](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/theme.service.ts#L45-L90):
   - Resizes logo to max `160px` on canvas and compresses to `<= 55,000` chars (PNG or stepped JPEG fallback).
   - `extractBrandPalette(...)` extracts two distinct, contrast-safe HSL colors (`primaryColor` and `secondaryColor`) and previews the live UI palette.
3. Form submit sends `POST /api/v1/auth/register` → [AuthService.register](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/auth/AuthService.java#L131-L222):
   - Creates `Tenant` (`TRIAL` status + `logoDataUrl`, `brandPrimaryColor`, `brandSecondaryColor`).
   - Creates `TenantSubscription` linked to the chosen `SubscriptionPlan`.
   - Auto-provisions default `Company` (`<CODE>-HQ`) and `Branch` (`HO` Head Office).
   - Bootstraps 6 tenant roles via [TenantRoleBootstrapService](file:///d:/HRMS-PAYROLL/backend/src/main/java/com/company/hrms/role/TenantRoleBootstrapService.java): `ORGANIZATION_OWNER`, `COMPANY_ADMIN`, `HR_MANAGER`, `PAYROLL_MANAGER`, `MANAGER`, `EMPLOYEE`.
   - Creates the owner `User` (BCrypt-12 password), assigns `ORGANIZATION_OWNER`, records `TENANT_REGISTERED` audit log, and returns JWT + `UserProfileResponse`.
4. Angular `AuthService.persistSession(...)` saves tokens/profile, applies the dynamic CSS theme, and routes to `/app/dashboard`.

### B. Login & Portal Routing Flow
1. User signs in at `/login` ([login.page.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/features/auth/login.page.ts)) with `tenantCode`, `email`, `password` (and `mfaCode` if TOTP MFA is enabled).
2. `AuthService.login(...)` checks tenant status (`ACTIVE` / `TRIAL`), user lockouts (locks after 5 failed attempts), password, and optional TOTP verification, then logs `LoginHistory` and issues JWT + refresh token.
3. `AuthService.defaultLandingRoute()` routes based on role:
   - `SUPER_ADMIN` → `/super-admin/dashboard`
   - `EMPLOYEE` only → `/employee/dashboard`
   - All other organization roles → `/app/dashboard`

### C. Sidebar Branding & Live Theme Updates
1. [PortalShellComponent](file:///d:/HRMS-PAYROLL/frontend/src/app/layout/portal-shell.component.ts) displays the company's uploaded `logoDataUrl` (or a branded monogram fallback `.company-monogram`) alongside `tenantName` and `tenantCode`.
2. On initialization (`ngOnInit`), `PortalShellComponent` calls `authService.fetchProfile()` (`GET /api/v1/auth/me`) so any refreshed tab stays synced with the latest backend branding and permissions.
3. In `/app/settings` ([settings.page.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/features/settings/settings.page.ts)), admins can upload/change the logo or adjust colors and click **Save Company Branding** (`PUT /api/v1/auth/branding`), or enable 2FA (`POST /api/v1/auth/enable-mfa` → `POST /api/v1/auth/verify-mfa`).

---

## 6. Database Schema Overview (Flyway `V1`–`V4`)

```mermaid
erDiagram
    tenants ||--o{ companies : owns
    tenants ||--o{ users : contains
    tenants ||--o{ roles : defines
    tenants ||--o{ tenant_subscriptions : subscribes
    subscription_plans ||--o{ tenant_subscriptions : plan
    companies ||--o{ branches : has
    companies ||--o{ departments : has
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : mapped
    users ||--o{ user_roles : assigned
    roles ||--o{ user_roles : role
```

| Migration | Tables Created / Altered |
| --- | --- |
| `V1__init_saas_and_auth.sql` | `tenants`, `subscription_plans`, `plan_features`, `tenant_subscriptions`, `subscription_payments`, `tenant_domains`, `tenant_settings`, `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `refresh_tokens`, `password_reset_tokens`, `email_verification_tokens`, `login_history`, `audit_logs` |
| `V2__init_organization_tables.sql` | `companies`, `locations`, `branches`, `departments`, `designations`, `work_calendars`, `holidays` |
| `V3__seed_plans_and_permissions.sql` | Seeds 4 subscription plans (`STARTER`, `GROWTH`, `BUSINESS`, `ENTERPRISE`) & 32 permissions across `PLATFORM`, `ORGANIZATION`, `USER`, `ROLE`, `EMPLOYEE`, `ATTENDANCE`, `LEAVE`, `PAYROLL`, `REPORT`, `SETTINGS`, `ESS` |
| `V4__add_tenant_branding.sql` | Alters `tenants` to add `logo_data_url`, `brand_primary_color`, `brand_secondary_color` |

---

## 7. Frontend Routes vs. Data Source (Backend API vs. Client Store)

> Today, **Authentication, Tenant Onboarding/Branding, Subscriptions, MFA, and Super Admin Governance** are wired end to end to live Spring Boot REST endpoints and MySQL. The operational **HR, Attendance, Leave, Payroll, ATS, and ESS** pages use [HrWorkspaceStore](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/hr-workspace.store.ts) (signal-based in-memory workspace state) while their backend REST controllers are planned for next phases.

| Area / Route | Page Component | Data Source |
| --- | --- | --- |
| `/` | `LandingPage` | Static + `GET /api/v1/subscriptions/plans` |
| `/login`, `/register`, `/forgot-password` | `LoginPage`, `RegisterPage`, `ForgotPasswordPage` | `POST /api/v1/auth/login`, `/register`, `/forgot-password`, `/reset-password` |
| `/super-admin/dashboard`, `/tenants`, `/audit-logs` | `SuperAdminDashboardPage`, `SuperAdminTenantsPage`, `SuperAdminAuditLogsPage` | `GET /api/v1/super-admin/*`, `POST .../approve`, `.../suspend`, `.../activate` |
| `/super-admin/subscriptions`, `/app/subscriptions` | `SuperAdminSubscriptionsPage`, `SubscriptionsPage` | `GET /api/v1/subscriptions/plans`, `/api/v1/subscriptions/current` |
| `/app/settings` | `SettingsPage` | `GET /api/v1/auth/me`, `PUT /api/v1/auth/branding`, `POST /enable-mfa`, `/verify-mfa` |
| `/app/dashboard` | `CompanyDashboardPage` | `HrWorkspaceStore` + SVG charts (`charts.component.ts`) |
| `/app/organization`, `/employees`, `/recruitment`, `/onboarding` | `OrganizationPage`, `EmployeesListPage`, `RecruitmentPage`, `OnboardingPage` | `HrWorkspaceStore` + Add/Edit modal & Delete confirmation + `ExportMenuComponent` |
| `/app/attendance`, `/leave`, `/shifts` | `AttendancePage`, `LeavePage`, `ShiftsPage` | `HrWorkspaceStore` |
| `/app/payroll`, `/payroll/runs`, `/performance`, `/expenses`, `/assets`, `/training`, `/separation`, `/reports`, `/users` | Feature pages under `features/` | `HrWorkspaceStore` + Indian CTC/PF/PT calculations & CSV/Excel/PDF exports |
| `/employee/*` (`dashboard`, `profile`, `attendance`, `leave`, `payslips`) | `Ess*Page` | `HrWorkspaceStore` |

---

## 8. Shared UI Design System & Export Flow

- **Global Controls ([styles.scss](file:///d:/HRMS-PAYROLL/frontend/src/styles.scss))**: Standardized `36px` (`--control-height`) inputs/selects/buttons, hover/focus brand rings, and red validation borders (`.ng-invalid.ng-touched`).
- **Dynamic Branding CSS Variables**: Controlled by [ThemeService](file:///d:/HRMS-PAYROLL/frontend/src/app/core/services/theme.service.ts) (`--brand-primary`, `--brand-secondary`, `--brand-gradient`, `--brand-soft`, `--brand-accent-soft`, `--brand-ring`).
- **CRUD Pattern**: List pages render [DynamicDataTableComponent](file:///d:/HRMS-PAYROLL/frontend/src/app/shared/reusable-tables/dynamic-data-table.component.ts) with `36px` icon actions ([ActionIconButtonComponent](file:///d:/HRMS-PAYROLL/frontend/src/app/shared/components/action-icon-button.component.ts)), popup [FormModalComponent](file:///d:/HRMS-PAYROLL/frontend/src/app/shared/dialogs/form-modal.component.ts) for Add/Edit, [ConfirmationDialogComponent](file:///d:/HRMS-PAYROLL/frontend/src/app/shared/dialogs/confirmation-dialog.component.ts) for Delete, and [ToastContainerComponent](file:///d:/HRMS-PAYROLL/frontend/src/app/shared/components/toast-container.component.ts) for notifications.
- **Exports ([export-menu.component.ts](file:///d:/HRMS-PAYROLL/frontend/src/app/shared/components/export-menu.component.ts))**: Generates CSV, Excel `.xls` XML, and branded printable PDF report previews stamped with the company's logo, `tenantName`, and dynamic theme colors.
