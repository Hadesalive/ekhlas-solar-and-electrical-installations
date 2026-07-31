-- =====================================================
-- Retire Legacy Tables Migration
-- Drops every table tied to the retired customer portal,
-- order/checkout flow, maintenance, analytics, tickets,
-- notifications, multi-role auth system, and the advanced
-- features migration (service tickets, billing, monitoring,
-- customer analytics, etc. from advanced_features_migration.sql).
--
-- ⚠️  DESTRUCTIVE / IRREVERSIBLE — READ BEFORE RUNNING ⚠️
-- This migration permanently drops tables and all data in them.
-- There is no undo. Before running this against a live/production
-- Supabase project:
--   1. Take a manual backup, or confirm Point-in-Time Recovery (PITR)
--      is enabled and note the current timestamp, via
--      Supabase Dashboard → Project Settings → Database → Backups.
--   2. Confirm you are connected to the correct project (check the
--      project ref in the SQL editor URL) before running.
--   3. Only run this once you're sure none of the 38 tables listed
--      below are still in use.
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

BEGIN;

-- ---------------------------------------------------
-- Legacy customer portal / orders / multi-role auth system
-- ---------------------------------------------------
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

-- ---------------------------------------------------
-- Advanced features migration (database/advanced_features_migration.sql):
-- service tickets, customer portal v2, customer analytics,
-- maintenance scheduling, IoT/performance monitoring, billing.
-- ---------------------------------------------------
DROP TABLE IF EXISTS ticket_status_history CASCADE;
DROP TABLE IF EXISTS ticket_attachments CASCADE;
DROP TABLE IF EXISTS service_tickets CASCADE;
DROP TABLE IF EXISTS customer_portal_sessions CASCADE;
DROP TABLE IF EXISTS customer_preferences CASCADE;
DROP TABLE IF EXISTS customer_lifetime_metrics CASCADE;
DROP TABLE IF EXISTS solar_system_performance CASCADE;
DROP TABLE IF EXISTS customer_interactions CASCADE;
DROP TABLE IF EXISTS customer_tag_assignments CASCADE;
DROP TABLE IF EXISTS customer_tags CASCADE;
DROP TABLE IF EXISTS maintenance_checklists CASCADE;
DROP TABLE IF EXISTS maintenance_task_completions CASCADE;
DROP TABLE IF EXISTS maintenance_schedules CASCADE;
DROP TABLE IF EXISTS system_monitoring_data CASCADE;
DROP TABLE IF EXISTS system_alerts_detailed CASCADE;
DROP TABLE IF EXISTS invoice_line_items CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS service_contracts CASCADE;
DROP TABLE IF EXISTS schema_migrations CASCADE;

COMMIT;

-- =====================================================
-- VERIFICATION
-- Combined into a single result set (UNION ALL) so both checks are
-- visible together when run as one block in the Supabase SQL editor,
-- which only displays the last statement's result set.
-- =====================================================
SELECT table_name, 'should be dropped' AS status
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN (
  'order_status_history', 'order_items', 'orders', 'maintenance_records',
  'customer_portal_accounts', 'solar_systems', 'customer_analytics', 'customers',
  'revenue_tracking', 'product_performance', 'product_stock_movements',
  'notifications', 'system_alerts', 'activity_logs', 'system_logs',
  'user_sessions', 'user_preferences', 'company_settings', 'users',
  'ticket_status_history', 'ticket_attachments', 'service_tickets',
  'customer_portal_sessions', 'customer_preferences', 'customer_lifetime_metrics',
  'solar_system_performance', 'customer_interactions', 'customer_tag_assignments',
  'customer_tags', 'maintenance_checklists', 'maintenance_task_completions',
  'maintenance_schedules', 'system_monitoring_data', 'system_alerts_detailed',
  'invoice_line_items', 'invoices', 'service_contracts', 'schema_migrations'
)
UNION ALL
SELECT table_name, 'should remain' AS status
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN (
  'products', 'product_categories', 'portfolio_projects',
  'portfolio_features', 'portfolio_testimonials'
)
ORDER BY status, table_name;
