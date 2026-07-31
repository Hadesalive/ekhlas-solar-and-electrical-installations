-- Check the current structure of portfolio_projects table
-- Run this to see what columns actually exist

-- Show table structure
\d portfolio_projects;

-- Or alternatively, use this query:
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'portfolio_projects' 
ORDER BY ordinal_position;

-- Show sample data if any exists
SELECT * FROM portfolio_projects LIMIT 1;
