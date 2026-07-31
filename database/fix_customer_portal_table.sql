-- =====================================================
-- Fix Customer Portal Accounts Table
-- =====================================================
-- This script checks and fixes the customer_portal_accounts table
-- to ensure it has all required columns
-- =====================================================

-- First, let's check if the table exists and what columns it has
DO $$
BEGIN
    -- Check if table exists
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'customer_portal_accounts') THEN
        RAISE NOTICE 'Table customer_portal_accounts exists';
        
        -- Check columns
        RAISE NOTICE 'Current columns:';
        FOR col IN 
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'customer_portal_accounts'
            ORDER BY ordinal_position
        LOOP
            RAISE NOTICE '  %: % (nullable: %)', col.column_name, col.data_type, col.is_nullable;
        END LOOP;
    ELSE
        RAISE NOTICE 'Table customer_portal_accounts does not exist - creating it';
        
        -- Create the table with all required columns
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
        
        -- Create indexes
        CREATE INDEX idx_customer_portal_accounts_customer_id ON customer_portal_accounts(customer_id);
        CREATE INDEX idx_customer_portal_accounts_user_id ON customer_portal_accounts(user_id);
        CREATE INDEX idx_customer_portal_accounts_portal_username ON customer_portal_accounts(portal_username);
        
        RAISE NOTICE 'Table customer_portal_accounts created successfully';
    END IF;
END $$;

-- Now let's check if we need to add missing columns
DO $$
BEGIN
    -- Check if user_id column exists
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'user_id'
    ) THEN
        RAISE NOTICE 'Adding missing user_id column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN user_id UUID REFERENCES users(id) ON DELETE CASCADE;
        RAISE NOTICE 'user_id column added successfully';
    ELSE
        RAISE NOTICE 'user_id column already exists';
    END IF;
    
    -- Check if customer_id column exists
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'customer_id'
    ) THEN
        RAISE NOTICE 'Adding missing customer_id column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN customer_id UUID REFERENCES customers(id) ON DELETE CASCADE;
        RAISE NOTICE 'customer_id column added successfully';
    ELSE
        RAISE NOTICE 'customer_id column already exists';
    END IF;
    
    -- Check if portal_username column exists
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'portal_username'
    ) THEN
        RAISE NOTICE 'Adding missing portal_username column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN portal_username VARCHAR(100) UNIQUE;
        RAISE NOTICE 'portal_username column added successfully';
    ELSE
        RAISE NOTICE 'portal_username column already exists';
    END IF;
    
    -- Check if other required columns exist
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'last_login'
    ) THEN
        RAISE NOTICE 'Adding missing last_login column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN last_login TIMESTAMP;
        RAISE NOTICE 'last_login column added successfully';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'login_count'
    ) THEN
        RAISE NOTICE 'Adding missing login_count column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN login_count INTEGER DEFAULT 0;
        RAISE NOTICE 'login_count column added successfully';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'is_active'
    ) THEN
        RAISE NOTICE 'Adding missing is_active column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN is_active BOOLEAN DEFAULT true;
        RAISE NOTICE 'is_active column added successfully';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'created_at'
    ) THEN
        RAISE NOTICE 'Adding missing created_at column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        RAISE NOTICE 'created_at column added successfully';
    END IF;
    
    IF NOT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'customer_portal_accounts' AND column_name = 'updated_at'
    ) THEN
        RAISE NOTICE 'Adding missing updated_at column...';
        ALTER TABLE customer_portal_accounts ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        RAISE NOTICE 'updated_at column added successfully';
    END IF;
END $$;

-- Verify final table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'customer_portal_accounts'
ORDER BY ordinal_position;

-- Check if indexes exist
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'customer_portal_accounts';

-- Final verification
SELECT 'customer_portal_accounts table structure verified and fixed' as status;
