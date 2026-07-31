-- =====================================================
-- Simple Fix: Drop and Recreate Customer Portal Table
-- =====================================================
-- This script completely recreates the customer_portal_accounts table
-- to ensure it has the correct structure
-- =====================================================

-- Drop the existing table if it exists (this will remove any data)
DROP TABLE IF EXISTS customer_portal_accounts CASCADE;

-- Create the table with the correct structure
CREATE TABLE customer_portal_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    portal_username VARCHAR(100) UNIQUE,
    last_login TIMESTAMP,
    login_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_customer_portal_accounts_customer_id ON customer_portal_accounts(customer_id);
CREATE INDEX idx_customer_portal_accounts_user_id ON customer_portal_accounts(user_id);
CREATE INDEX idx_customer_portal_accounts_portal_username ON customer_portal_accounts(portal_username);

-- Add comment for documentation
COMMENT ON TABLE customer_portal_accounts IS 'Links customers with their user authentication accounts for portal access';

-- Verify the table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'customer_portal_accounts'
ORDER BY ordinal_position;

-- Show success message
SELECT 'customer_portal_accounts table recreated successfully' as status;
