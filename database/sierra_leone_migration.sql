-- =====================================================
-- Sierra Leone Migration Script
-- Updates existing database to use Sierra Leone defaults
-- =====================================================

-- Update existing company_settings to use Sierra Leone defaults
UPDATE company_settings 
SET 
    currency = 'SLE', 
    timezone = 'Africa/Freetown',
    address = 'Freetown, Sierra Leone, West Africa',
    phone = '+232 XXX XXXX',
    updated_at = CURRENT_TIMESTAMP
WHERE currency = 'USD' OR timezone = 'America/Los_Angeles';

-- Update existing user_preferences to use Sierra Leone defaults
UPDATE user_preferences 
SET 
    currency = 'SLE', 
    timezone = 'West Africa Time (WAT)',
    updated_at = CURRENT_TIMESTAMP
WHERE currency = 'USD' OR timezone = 'Pacific Time (PT)';

-- Insert default Sierra Leone company settings if none exist
INSERT INTO company_settings (company_name, website, address, phone, email, currency, timezone, created_at, updated_at)
SELECT 
    'UPS Systems Rescue', 
    'https://ups-systems.com', 
    'Freetown, Sierra Leone, West Africa', 
    '+232 XXX XXXX', 
    'info@ups-systems.com', 
    'SLE', 
    'Africa/Freetown',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM company_settings);

-- Update schema defaults for future records
ALTER TABLE company_settings 
ALTER COLUMN currency SET DEFAULT 'SLE',
ALTER COLUMN timezone SET DEFAULT 'Africa/Freetown';

-- Verify the changes
SELECT 'Migration completed successfully!' as status;
SELECT COUNT(*) as updated_company_settings FROM company_settings WHERE currency = 'SLE';
SELECT COUNT(*) as updated_user_preferences FROM user_preferences WHERE currency = 'SLE';
