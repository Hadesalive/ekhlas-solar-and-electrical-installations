-- =====================================================
-- Fix Users Table - Remove password_hash Column
-- =====================================================
-- This script removes the password_hash column from the users table
-- since we're using Supabase Auth for authentication
-- =====================================================

-- Check if password_hash column exists
DO $$
BEGIN
    IF EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'password_hash'
    ) THEN
        RAISE NOTICE 'Removing password_hash column from users table...';
        
        -- Remove the password_hash column
        ALTER TABLE users DROP COLUMN password_hash;
        
        RAISE NOTICE 'password_hash column removed successfully';
    ELSE
        RAISE NOTICE 'password_hash column does not exist - no action needed';
    END IF;
END $$;

-- Verify the table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'users'
ORDER BY ordinal_position;

-- Show success message
SELECT 'users table updated successfully - password_hash column removed' as status;
