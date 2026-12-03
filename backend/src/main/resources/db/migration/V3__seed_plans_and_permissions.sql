-- =============================================================================
-- V3: Seed Default SaaS Plans, Plan Features, and System Permissions
-- =============================================================================

INSERT INTO subscription_plans (code, name, description, monthly_price, annual_price, currency, employee_limit, trial_days, is_custom, is_active)
VALUES
    ('STARTER', 'Starter', 'Core HR, Leave & Attendance for early-stage teams up to 20 employees', 999.00, 9990.00, 'INR', 20, 14, FALSE, TRUE),
    ('GROWTH', 'Growth', 'Adds Payroll, Statutory Reports & Notifications for teams up to 50 employees', 2499.00, 24990.00, 'INR', 50, 14, FALSE, TRUE),
    ('BUSINESS', 'Business', 'Adds Recruitment (ATS), Performance & Approval Workflows up to 150 employees', 4999.00, 49990.00, 'INR', 150, 14, FALSE, TRUE),
    ('ENTERPRISE', 'Enterprise', 'Multi-company, advanced RBAC security & custom integrations', 0.00, 0.00, 'INR', NULL, 30, TRUE, TRUE);

-- Starter features
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'CORE_HR', '20', TRUE FROM subscription_plans WHERE code = 'STARTER';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'ATTENDANCE_LEAVE', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'STARTER';

-- Growth features
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'CORE_HR', '50', TRUE FROM subscription_plans WHERE code = 'GROWTH';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'ATTENDANCE_LEAVE', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'GROWTH';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'PAYROLL', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'GROWTH';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'REPORTS', 'STANDARD', TRUE FROM subscription_plans WHERE code = 'GROWTH';

-- Business features
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'CORE_HR', '150', TRUE FROM subscription_plans WHERE code = 'BUSINESS';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'PAYROLL', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'BUSINESS';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'RECRUITMENT', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'BUSINESS';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'PERFORMANCE', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'BUSINESS';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'WORKFLOWS', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'BUSINESS';

-- Enterprise features
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'MULTI_COMPANY', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'ENTERPRISE';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'PAYROLL', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'ENTERPRISE';
INSERT INTO plan_features (plan_id, feature_code, limit_value, is_enabled)
SELECT id, 'CUSTOM_INTEGRATIONS', 'UNLIMITED', TRUE FROM subscription_plans WHERE code = 'ENTERPRISE';

-- =============================================================================
-- Granular Permissions
-- =============================================================================

INSERT INTO permissions (permission_code, module_name, action_name, description) VALUES
    ('PLATFORM_TENANT_VIEW', 'PLATFORM', 'VIEW', 'View SaaS tenants and usage analytics'),
    ('PLATFORM_TENANT_MANAGE', 'PLATFORM', 'EDIT', 'Approve, suspend, and configure SaaS tenants'),
    ('PLATFORM_SUBSCRIPTION_MANAGE', 'PLATFORM', 'PROCESS', 'Manage SaaS subscription plans and renewals'),
    ('PLATFORM_AUDIT_VIEW', 'PLATFORM', 'VIEW', 'View platform-wide audit logs'),

    ('ORG_VIEW', 'ORGANIZATION', 'VIEW', 'View organization and company hierarchy'),
    ('ORG_CREATE', 'ORGANIZATION', 'CREATE', 'Create companies, branches, departments, designations'),
    ('ORG_EDIT', 'ORGANIZATION', 'EDIT', 'Edit organization structure and calendars'),
    ('ORG_DELETE', 'ORGANIZATION', 'DELETE', 'Delete organization entities'),

    ('USER_VIEW', 'USER', 'VIEW', 'View users and role assignments'),
    ('USER_CREATE', 'USER', 'CREATE', 'Create users within tenant'),
    ('USER_EDIT', 'USER', 'EDIT', 'Edit users and assign roles'),
    ('USER_DELETE', 'USER', 'DELETE', 'Deactivate or remove users'),

    ('ROLE_VIEW', 'ROLE', 'VIEW', 'View roles and permissions'),
    ('ROLE_MANAGE', 'ROLE', 'EDIT', 'Create and update roles and permissions'),

    ('EMPLOYEE_VIEW', 'EMPLOYEE', 'VIEW', 'View employee records'),
    ('EMPLOYEE_CREATE', 'EMPLOYEE', 'CREATE', 'Create employee records'),
    ('EMPLOYEE_EDIT', 'EMPLOYEE', 'EDIT', 'Update employee records'),
    ('EMPLOYEE_DELETE', 'EMPLOYEE', 'DELETE', 'Soft delete or deactivate employee records'),
    ('EMPLOYEE_EXPORT', 'EMPLOYEE', 'EXPORT', 'Export employee directory data'),

    ('ATTENDANCE_VIEW', 'ATTENDANCE', 'VIEW', 'View attendance records'),
    ('ATTENDANCE_CREATE', 'ATTENDANCE', 'CREATE', 'Record or punch attendance'),
    ('ATTENDANCE_APPROVE', 'ATTENDANCE', 'APPROVE', 'Approve attendance regularizations'),

    ('LEAVE_VIEW', 'LEAVE', 'VIEW', 'View leave applications and balances'),
    ('LEAVE_CREATE', 'LEAVE', 'CREATE', 'Apply for leave'),
    ('LEAVE_APPROVE', 'LEAVE', 'APPROVE', 'Approve or reject leave requests'),

    ('PAYROLL_VIEW', 'PAYROLL', 'VIEW', 'View payroll runs and payslips'),
    ('PAYROLL_PROCESS', 'PAYROLL', 'PROCESS', 'Calculate and process monthly payroll'),
    ('PAYROLL_APPROVE', 'PAYROLL', 'APPROVE', 'Approve and finalize payroll runs'),
    ('PAYROLL_EXPORT', 'PAYROLL', 'EXPORT', 'Export bank transfer files and statutory reports'),

    ('REPORT_VIEW', 'REPORT', 'VIEW', 'View HR and business reports'),
    ('REPORT_EXPORT', 'REPORT', 'EXPORT', 'Export reports in CSV/Excel/PDF'),

    ('SETTINGS_VIEW', 'SETTINGS', 'VIEW', 'View tenant and company settings'),
    ('SETTINGS_EDIT', 'SETTINGS', 'EDIT', 'Update tenant and company settings'),

    ('ESS_PROFILE_VIEW', 'ESS', 'VIEW', 'Access Employee Self-Service portal');
