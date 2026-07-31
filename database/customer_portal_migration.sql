-- =====================================================
-- Customer Portal Accounts Migration
-- =====================================================
-- This migration adds the missing customer_portal_accounts table
-- that links customers with their user authentication accounts
-- =====================================================

-- Add customer portal accounts table
CREATE TABLE IF NOT EXISTS customer_portal_accounts (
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

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_customer_portal_accounts_customer_id ON customer_portal_accounts(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_portal_accounts_user_id ON customer_portal_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_portal_accounts_portal_username ON customer_portal_accounts(portal_username);

-- Add comment for documentation
COMMENT ON TABLE customer_portal_accounts IS 'Links customers with their user authentication accounts for portal access';

-- Verify table creation
SELECT 'customer_portal_accounts table created successfully' as status;
