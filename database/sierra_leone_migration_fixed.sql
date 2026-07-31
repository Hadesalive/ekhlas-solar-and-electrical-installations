-- =====================================================
-- Sierra Leone Migration Script (Fixed)
-- Updates existing database to use Sierra Leone defaults
-- =====================================================

-- First, add missing columns to user_preferences if they don't exist
DO $$ 
BEGIN
    -- Add date_format column if it doesn't exist (only this belongs in user_preferences)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_preferences' AND column_name = 'date_format') THEN
        ALTER TABLE user_preferences ADD COLUMN date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY';
    END IF;
    
    -- Remove currency and timezone from user_preferences if they exist (they belong in company_settings)
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'user_preferences' AND column_name = 'currency') THEN
        ALTER TABLE user_preferences DROP COLUMN currency;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'user_preferences' AND column_name = 'timezone') THEN
        ALTER TABLE user_preferences DROP COLUMN timezone;
    END IF;
END $$;

-- Update existing company_settings to use Sierra Leone defaults
UPDATE company_settings 
SET 
    currency = 'SLE', 
    timezone = 'Africa/Freetown',
    address = 'Freetown, Sierra Leone, West Africa',
    phone = '+232 XXX XXXX',
    updated_at = CURRENT_TIMESTAMP
WHERE currency = 'USD' OR timezone = 'America/Los_Angeles';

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
SELECT 'user_preferences table cleaned up - currency and timezone removed' as cleanup_status;
