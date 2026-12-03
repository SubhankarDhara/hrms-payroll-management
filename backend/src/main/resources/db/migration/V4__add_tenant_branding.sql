-- =============================================================================
-- V4: Per-tenant company logo and dynamic brand color palette
-- =============================================================================

ALTER TABLE tenants ADD COLUMN logo_data_url TEXT NULL;
ALTER TABLE tenants ADD COLUMN brand_primary_color VARCHAR(20) NOT NULL DEFAULT '#14a38b';
ALTER TABLE tenants ADD COLUMN brand_secondary_color VARCHAR(20) NOT NULL DEFAULT '#0f766e';
