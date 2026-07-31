-- =====================================================
-- Check for Orphaned User Accounts
-- =====================================================
-- This script helps identify customers who might have user accounts
-- but are not properly linked through customer_portal_accounts
-- =====================================================

-- Check for customers with potential user accounts
SELECT 
    c.id as customer_id,
    c.customer_code,
    c.first_name,
    c.last_name,
    c.email,
    CASE 
        WHEN u.id IS NOT NULL THEN 'Has User Account'
        ELSE 'No User Account'
    END as user_status,
    CASE 
        WHEN cpa.id IS NOT NULL THEN 'Linked to Portal'
        ELSE 'Not Linked to Portal'
    END as portal_status,
    u.id as user_id,
    u.role as user_role,
    u.status as user_status
FROM customers c
LEFT JOIN users u ON c.email = u.email
LEFT JOIN customer_portal_accounts cpa ON c.id = cpa.customer_id
WHERE u.role = 'customer' OR u.role IS NULL
ORDER BY c.created_at DESC;

-- Check for user accounts that might be customers
SELECT 
    u.id as user_id,
    u.email,
    u.first_name,
    u.last_name,
    u.role,
    u.status,
    CASE 
        WHEN c.id IS NOT NULL THEN 'Has Customer Record'
        ELSE 'No Customer Record'
    END as customer_status,
    c.id as customer_id,
    c.customer_code
FROM users u
LEFT JOIN customers c ON u.email = c.email
WHERE u.role = 'customer'
ORDER BY u.created_at DESC;

-- Summary statistics
SELECT 
    COUNT(*) as total_customers,
    COUNT(CASE WHEN u.id IS NOT NULL THEN 1 END) as customers_with_users,
    COUNT(CASE WHEN cpa.id IS NOT NULL THEN 1 END) as customers_linked_to_portal,
    COUNT(CASE WHEN u.id IS NOT NULL AND cpa.id IS NULL THEN 1 END) as orphaned_user_accounts
FROM customers c
LEFT JOIN users u ON c.email = u.email
LEFT JOIN customer_portal_accounts cpa ON c.id = cpa.customer_id;
