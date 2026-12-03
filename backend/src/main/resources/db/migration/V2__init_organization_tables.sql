-- =============================================================================
-- V2: Organization, Company, Branch, Department, Designation & Work Calendar
-- =============================================================================

CREATE TABLE companies (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_code VARCHAR(50) NOT NULL,
    name VARCHAR(180) NOT NULL,
    legal_name VARCHAR(200) NULL,
    registration_no VARCHAR(100) NULL,
    pan_number VARCHAR(20) NULL,
    tan_number VARCHAR(20) NULL,
    gstin VARCHAR(20) NULL,
    financial_year_start_month INT NOT NULL DEFAULT 4,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_companies_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT uk_companies_tenant_code UNIQUE (tenant_id, company_code)
);
CREATE INDEX idx_companies_tenant ON companies (tenant_id, is_deleted);

CREATE TABLE locations (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    address_line1 VARCHAR(255) NULL,
    address_line2 VARCHAR(255) NULL,
    city VARCHAR(100) NULL,
    state VARCHAR(100) NULL,
    postal_code VARCHAR(20) NULL,
    country_code VARCHAR(10) NOT NULL DEFAULT 'IN',
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    CONSTRAINT fk_locations_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id)
);

CREATE TABLE branches (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_id BIGINT NOT NULL,
    location_id BIGINT NULL,
    branch_code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    is_head_office BOOLEAN NOT NULL DEFAULT FALSE,
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_branches_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_branches_company FOREIGN KEY (company_id) REFERENCES companies (id),
    CONSTRAINT fk_branches_location FOREIGN KEY (location_id) REFERENCES locations (id),
    CONSTRAINT uk_branches_tenant_company_code UNIQUE (tenant_id, company_id, branch_code)
);
CREATE INDEX idx_branches_tenant_company ON branches (tenant_id, company_id);

CREATE TABLE departments (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_id BIGINT NOT NULL,
    branch_id BIGINT NULL,
    parent_department_id BIGINT NULL,
    department_code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_departments_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_departments_company FOREIGN KEY (company_id) REFERENCES companies (id),
    CONSTRAINT fk_departments_branch FOREIGN KEY (branch_id) REFERENCES branches (id),
    CONSTRAINT fk_departments_parent FOREIGN KEY (parent_department_id) REFERENCES departments (id),
    CONSTRAINT uk_departments_tenant_company_code UNIQUE (tenant_id, company_id, department_code)
);
CREATE INDEX idx_departments_tenant_company ON departments (tenant_id, company_id);

CREATE TABLE designations (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_id BIGINT NULL,
    designation_code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    grade_level INT NULL,
    description VARCHAR(500) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    CONSTRAINT fk_designations_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_designations_company FOREIGN KEY (company_id) REFERENCES companies (id),
    CONSTRAINT uk_designations_tenant_code UNIQUE (tenant_id, designation_code)
);

CREATE TABLE work_calendars (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_id BIGINT NULL,
    name VARCHAR(120) NOT NULL,
    working_days_mask VARCHAR(20) NOT NULL DEFAULT 'MON,TUE,WED,THU,FRI',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    CONSTRAINT fk_work_calendars_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_work_calendars_company FOREIGN KEY (company_id) REFERENCES companies (id)
);

CREATE TABLE holidays (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_id BIGINT NULL,
    branch_id BIGINT NULL,
    holiday_name VARCHAR(150) NOT NULL,
    holiday_date DATE NOT NULL,
    holiday_type VARCHAR(30) NOT NULL DEFAULT 'PUBLIC',
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    CONSTRAINT fk_holidays_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_holidays_company FOREIGN KEY (company_id) REFERENCES companies (id),
    CONSTRAINT fk_holidays_branch FOREIGN KEY (branch_id) REFERENCES branches (id)
);
CREATE INDEX idx_holidays_tenant_date ON holidays (tenant_id, holiday_date);

CREATE TABLE shifts (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    company_id BIGINT NULL,
    shift_code VARCHAR(50) NOT NULL,
    shift_name VARCHAR(120) NOT NULL,
    shift_type VARCHAR(30) NOT NULL DEFAULT 'FIXED',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    grace_minutes INT NOT NULL DEFAULT 15,
    is_night_shift BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_by BIGINT NULL,
    updated_by BIGINT NULL,
    CONSTRAINT fk_shifts_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_shifts_company FOREIGN KEY (company_id) REFERENCES companies (id),
    CONSTRAINT uk_shifts_tenant_code UNIQUE (tenant_id, shift_code)
);
