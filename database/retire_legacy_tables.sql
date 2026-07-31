-- =====================================================
-- Retire Legacy Tables Migration
-- Drops every table tied to the retired customer portal,
-- order/checkout flow, maintenance, analytics, tickets,
-- notifications, and multi-role auth system.
--
-- Run this manually in the Supabase SQL editor. CASCADE is
-- used because these tables have foreign-key relationships
-- to each other (e.g. orders -> customers) — CASCADE also
-- drops any dependent views/constraints on them, which is
-- intended here since the whole subsystem is being removed.
--
-- Kept, untouched: products, product_categories,
-- portfolio_projects, portfolio_features, portfolio_testimonials.
-- =====================================================

DROP TABLE IF EXISTS order_status_history CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS maintenance_records CASCADE;
DROP TABLE IF EXISTS customer_portal_accounts CASCADE;
DROP TABLE IF EXISTS solar_systems CASCADE;
DROP TABLE IF EXISTS customer_analytics CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS revenue_tracking CASCADE;
DROP TABLE IF EXISTS product_performance CASCADE;
DROP TABLE IF EXISTS product_stock_movements CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS system_alerts CASCADE;
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS system_logs CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS user_preferences CASCADE;
DROP TABLE IF EXISTS company_settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Verify: these should all return 0 rows (table no longer exists).
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN (
  'order_status_history', 'order_items', 'orders', 'maintenance_records',
  'customer_portal_accounts', 'solar_systems', 'customer_analytics', 'customers',
  'revenue_tracking', 'product_performance', 'product_stock_movements',
  'notifications', 'system_alerts', 'activity_logs', 'system_logs',
  'user_sessions', 'user_preferences', 'company_settings', 'users'
);

-- Verify these five remain untouched:
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN (
  'products', 'product_categories', 'portfolio_projects',
  'portfolio_features', 'portfolio_testimonials'
);
