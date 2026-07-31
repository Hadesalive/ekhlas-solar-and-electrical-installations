-- =====================================================
-- UPS Systems Rescue - Advanced Features Migration
-- =====================================================
-- This migration adds advanced functionality for:
-- 1. Service Ticket System
-- 2. Advanced Customer Portal
-- 3. Enhanced Customer Analytics Dashboard
-- 4. Advanced Maintenance Management
-- 5. Performance Monitoring & IoT Integration
-- 6. Financial & Billing Enhancements
-- =====================================================

-- Migration version tracking
CREATE TABLE IF NOT EXISTS schema_migrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert this migration record
INSERT INTO schema_migrations (version, description) VALUES 
('2024-01-advanced-features', 'Advanced features migration: service tickets, customer portal, analytics, maintenance, monitoring, billing')
ON CONFLICT (version) DO NOTHING;

-- =====================================================
-- 1. SERVICE TICKET SYSTEM ENHANCEMENTS
-- =====================================================

-- Enhanced service ticket management
CREATE TABLE IF NOT EXISTS service_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(20) UNIQUE NOT NULL, -- TKT-001 format
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    solar_system_id UUID REFERENCES solar_systems(id) ON DELETE CASCADE,
    ticket_type VARCHAR(50) NOT NULL, -- maintenance, repair, emergency, upgrade, consultation
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical, emergency
    status VARCHAR(20) DEFAULT 'open', -- open, assigned, in_progress, waiting_customer, resolved, closed
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    customer_notes TEXT,
    internal_notes TEXT,
    assigned_to UUID REFERENCES users(id),
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    scheduled_date DATE,
    completed_date TIMESTAMP,
    customer_rating INTEGER CHECK (customer_rating >= 1 AND customer_rating <= 5),
    customer_feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket status history for tracking workflow
CREATE TABLE IF NOT EXISTS ticket_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID REFERENCES service_tickets(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    notes TEXT,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ticket attachments (photos, documents)
CREATE TABLE IF NOT EXISTS ticket_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID REFERENCES service_tickets(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(50),
    file_size INTEGER,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. ADVANCED CUSTOMER PORTAL FEATURES
-- =====================================================

-- Customer portal accounts
CREATE TABLE IF NOT EXISTS customer_portal_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer portal sessions
CREATE TABLE IF NOT EXISTS customer_portal_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer preferences and settings
CREATE TABLE IF NOT EXISTS customer_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    notifications_email BOOLEAN DEFAULT true,
    notifications_sms BOOLEAN DEFAULT false,
    notifications_maintenance BOOLEAN DEFAULT true,
    notifications_performance BOOLEAN DEFAULT true,
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'America/Los_Angeles',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. ENHANCED CUSTOMER ANALYTICS DASHBOARD
-- =====================================================

-- Customer lifetime value tracking
CREATE TABLE IF NOT EXISTS customer_lifetime_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    total_revenue DECIMAL(12,2) DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    total_maintenance_cost DECIMAL(10,2) DEFAULT 0,
    total_warranty_claims INTEGER DEFAULT 0,
    customer_satisfaction_score DECIMAL(3,2),
    retention_score DECIMAL(3,2),
    upsell_potential VARCHAR(20), -- low, medium, high
    risk_level VARCHAR(20), -- low, medium, high
    last_activity_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Solar system performance metrics
CREATE TABLE IF NOT EXISTS solar_system_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    solar_system_id UUID REFERENCES solar_systems(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    energy_produced_kwh DECIMAL(8,2),
    peak_power_kw DECIMAL(6,2),
    efficiency_percentage DECIMAL(5,2),
    weather_conditions VARCHAR(100),
    maintenance_required BOOLEAN DEFAULT false,
    performance_score DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer interaction tracking
CREATE TABLE IF NOT EXISTS customer_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    interaction_type VARCHAR(50) NOT NULL, -- call, email, chat, portal_login, service_request
    channel VARCHAR(50), -- phone, email, web, mobile_app
    duration_minutes INTEGER,
    outcome VARCHAR(100), -- resolved, escalated, scheduled, no_action_needed
    notes TEXT,
    agent_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer segmentation and tags
CREATE TABLE IF NOT EXISTS customer_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    color VARCHAR(7), -- hex color code
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer_tag_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES customer_tags(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES users(id),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, tag_id)
);

-- =====================================================
-- 4. ENHANCED MAINTENANCE & SERVICE MANAGEMENT
-- =====================================================

-- Maintenance schedules and recurring tasks
CREATE TABLE IF NOT EXISTS maintenance_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    solar_system_id UUID REFERENCES solar_systems(id) ON DELETE CASCADE,
    schedule_type VARCHAR(50) NOT NULL, -- monthly, quarterly, bi_annual, annual
    task_name VARCHAR(255) NOT NULL,
    description TEXT,
    estimated_duration_hours DECIMAL(4,2),
    required_parts TEXT[],
    last_performed DATE,
    next_due_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance checklists
CREATE TABLE IF NOT EXISTS maintenance_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID REFERENCES maintenance_schedules(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    is_required BOOLEAN DEFAULT true,
    order_index INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance task completion tracking
CREATE TABLE IF NOT EXISTS maintenance_task_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    checklist_item_id UUID REFERENCES maintenance_checklists(id) ON DELETE CASCADE,
    maintenance_record_id UUID REFERENCES maintenance_records(id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT false,
    completed_by UUID REFERENCES users(id),
    completed_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 5. PERFORMANCE MONITORING & IOT INTEGRATION
-- =====================================================

-- Real-time system monitoring data
CREATE TABLE IF NOT EXISTS system_monitoring_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    solar_system_id UUID REFERENCES solar_systems(id) ON DELETE CASCADE,
    timestamp TIMESTAMP NOT NULL,
    power_output_kw DECIMAL(6,2),
    voltage_v DECIMAL(6,2),
    current_a DECIMAL(6,2),
    temperature_c DECIMAL(5,2),
    battery_level_percent DECIMAL(5,2),
    inverter_efficiency DECIMAL(5,2),
    panel_efficiency DECIMAL(5,2),
    weather_temperature DECIMAL(5,2),
    weather_humidity DECIMAL(5,2),
    solar_irradiance_wm2 DECIMAL(8,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enhanced system alerts and notifications
CREATE TABLE IF NOT EXISTS system_alerts_detailed (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    solar_system_id UUID REFERENCES solar_systems(id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL, -- low_performance, high_temperature, battery_low, inverter_fault
    severity VARCHAR(20) NOT NULL, -- info, warning, error, critical
    message TEXT NOT NULL,
    threshold_value DECIMAL(10,2),
    actual_value DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'active', -- active, acknowledged, resolved
    acknowledged_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 6. FINANCIAL & BILLING ENHANCEMENTS
-- =====================================================

-- Service contracts and subscriptions
CREATE TABLE IF NOT EXISTS service_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    contract_number VARCHAR(50) UNIQUE NOT NULL,
    contract_type VARCHAR(50) NOT NULL, -- basic, premium, enterprise
    start_date DATE NOT NULL,
    end_date DATE,
    monthly_fee DECIMAL(10,2),
    annual_fee DECIMAL(10,2),
    included_services TEXT[],
    terms_and_conditions TEXT,
    status VARCHAR(20) DEFAULT 'active', -- active, expired, cancelled
    auto_renew BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoice and payment tracking
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, paid, overdue, cancelled
    payment_method VARCHAR(50),
    paid_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoice line items
CREATE TABLE IF NOT EXISTS invoice_line_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    description VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    line_item_type VARCHAR(50), -- product, service, maintenance, subscription
    reference_id UUID, -- product_id, service_ticket_id, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- PERFORMANCE INDEXES FOR NEW TABLES
-- =====================================================

-- Service Tickets
CREATE INDEX IF NOT EXISTS idx_service_tickets_customer ON service_tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_service_tickets_solar_system ON service_tickets(solar_system_id);
CREATE INDEX IF NOT EXISTS idx_service_tickets_status ON service_tickets(status);
CREATE INDEX IF NOT EXISTS idx_service_tickets_priority ON service_tickets(priority);
CREATE INDEX IF NOT EXISTS idx_service_tickets_assigned_to ON service_tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_service_tickets_scheduled_date ON service_tickets(scheduled_date);

-- Ticket Status History
CREATE INDEX IF NOT EXISTS idx_ticket_status_history_ticket ON ticket_status_history(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_status_history_status ON ticket_status_history(status);

-- Customer Portal
CREATE INDEX IF NOT EXISTS idx_customer_portal_accounts_customer ON customer_portal_accounts(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_portal_sessions_customer ON customer_portal_sessions(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_preferences_customer ON customer_preferences(customer_id);

-- Analytics
CREATE INDEX IF NOT EXISTS idx_customer_lifetime_metrics_customer ON customer_lifetime_metrics(customer_id);
CREATE INDEX IF NOT EXISTS idx_solar_system_performance_system ON solar_system_performance(solar_system_id);
CREATE INDEX IF NOT EXISTS idx_solar_system_performance_date ON solar_system_performance(date);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_customer ON customer_interactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_type ON customer_interactions(interaction_type);

-- Customer Tags
CREATE INDEX IF NOT EXISTS idx_customer_tag_assignments_customer ON customer_tag_assignments(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_tag_assignments_tag ON customer_tag_assignments(tag_id);

-- Maintenance
CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_system ON maintenance_schedules(solar_system_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_next_due ON maintenance_schedules(next_due_date);
CREATE INDEX IF NOT EXISTS idx_maintenance_checklists_schedule ON maintenance_checklists(schedule_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_task_completions_checklist ON maintenance_task_completions(checklist_item_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_task_completions_record ON maintenance_task_completions(maintenance_record_id);

-- Monitoring
CREATE INDEX IF NOT EXISTS idx_system_monitoring_data_system ON system_monitoring_data(solar_system_id);
CREATE INDEX IF NOT EXISTS idx_system_monitoring_data_timestamp ON system_monitoring_data(timestamp);
CREATE INDEX IF NOT EXISTS idx_system_alerts_detailed_system ON system_alerts_detailed(solar_system_id);
CREATE INDEX IF NOT EXISTS idx_system_alerts_detailed_status ON system_alerts_detailed(status);

-- Financial
CREATE INDEX IF NOT EXISTS idx_service_contracts_customer ON service_contracts(customer_id);
CREATE INDEX IF NOT EXISTS idx_service_contracts_status ON service_contracts(status);
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_due_date ON invoices(due_date);
CREATE INDEX IF NOT EXISTS idx_invoice_line_items_invoice ON invoice_line_items(invoice_id);

-- =====================================================
-- TRIGGERS FOR NEW TABLES
-- =====================================================

-- Update timestamps automatically for new tables
CREATE TRIGGER update_service_tickets_updated_at BEFORE UPDATE ON service_tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_portal_accounts_updated_at BEFORE UPDATE ON customer_portal_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_preferences_updated_at BEFORE UPDATE ON customer_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_lifetime_metrics_updated_at BEFORE UPDATE ON customer_lifetime_metrics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maintenance_schedules_updated_at BEFORE UPDATE ON maintenance_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_alerts_detailed_updated_at BEFORE UPDATE ON system_alerts_detailed FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_service_contracts_updated_at BEFORE UPDATE ON service_contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ENHANCED VIEWS FOR ANALYTICS DASHBOARD
-- =====================================================

-- Enhanced dashboard overview with new metrics
CREATE OR REPLACE VIEW dashboard_overview AS
SELECT 
    (SELECT COUNT(*) FROM customers WHERE status = 'active') as active_customers,
    (SELECT COUNT(*) FROM orders WHERE status IN ('pending', 'processing')) as pending_orders,
    (SELECT COUNT(*) FROM products WHERE stock_quantity <= min_stock_level) as low_stock_items,
    (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as monthly_revenue,
    (SELECT COUNT(*) FROM service_tickets WHERE status = 'open') as open_tickets,
    (SELECT COUNT(*) FROM service_tickets WHERE priority = 'critical' AND status IN ('open', 'assigned')) as critical_tickets,
    (SELECT COUNT(*) FROM solar_systems WHERE status = 'maintenance') as systems_needing_maintenance,
    (SELECT AVG(customer_satisfaction_score) FROM customer_lifetime_metrics WHERE customer_satisfaction_score IS NOT NULL) as avg_customer_satisfaction,
    (SELECT COUNT(*) FROM maintenance_schedules WHERE next_due_date <= CURRENT_DATE + INTERVAL '7 days') as upcoming_maintenance,
    (SELECT COUNT(*) FROM system_alerts_detailed WHERE status = 'active' AND severity IN ('high', 'critical')) as active_critical_alerts;

-- Customer performance summary with new metrics
CREATE OR REPLACE VIEW customer_performance_summary AS
SELECT 
    c.id,
    c.customer_code,
    c.first_name,
    c.last_name,
    c.email,
    c.status,
    c.customer_type,
    ss.system_type,
    ss.capacity_kw,
    ss.installation_date,
    ca.total_orders,
    ca.total_spent,
    clm.customer_satisfaction_score,
    clm.retention_score,
    clm.upsell_potential,
    clm.risk_level,
    (SELECT COUNT(*) FROM service_tickets st WHERE st.customer_id = c.id AND st.status = 'open') as open_tickets,
    (SELECT COUNT(*) FROM maintenance_records mr WHERE mr.solar_system_id = ss.id AND mr.status = 'scheduled') as pending_maintenance,
    (SELECT COUNT(*) FROM maintenance_schedules ms WHERE ms.solar_system_id = ss.id AND ms.is_active = true) as active_maintenance_schedules,
    (SELECT COUNT(*) FROM customer_interactions ci WHERE ci.customer_id = c.id AND ci.created_at >= CURRENT_DATE - INTERVAL '30 days') as recent_interactions,
    (SELECT STRING_AGG(ct.name, ', ') FROM customer_tag_assignments cta JOIN customer_tags ct ON cta.tag_id = ct.id WHERE cta.customer_id = c.id) as customer_tags
FROM customers c
LEFT JOIN solar_systems ss ON c.id = ss.customer_id
LEFT JOIN customer_analytics ca ON c.id = ca.customer_id
LEFT JOIN customer_lifetime_metrics clm ON c.id = clm.customer_id;

-- Service ticket summary view
CREATE VIEW service_ticket_summary AS
SELECT 
    st.id,
    st.ticket_number,
    st.title,
    st.priority,
    st.status,
    st.ticket_type,
    st.scheduled_date,
    st.estimated_hours,
    st.actual_hours,
    c.customer_code,
    c.first_name,
    c.last_name,
    c.email,
    ss.system_type,
    ss.capacity_kw,
    u.first_name as assigned_technician_first_name,
    u.last_name as assigned_technician_last_name,
    st.customer_rating,
    st.created_at,
    st.updated_at
FROM service_tickets st
JOIN customers c ON st.customer_id = c.id
LEFT JOIN solar_systems ss ON st.solar_system_id = ss.id
LEFT JOIN users u ON st.assigned_to = u.id;

-- Solar system performance summary
CREATE VIEW solar_system_performance_summary AS
SELECT 
    ss.id,
    ss.system_type,
    ss.capacity_kw,
    ss.installation_date,
    ss.status as system_status,
    c.customer_code,
    c.first_name,
    c.last_name,
    c.email,
    (SELECT AVG(performance_score) FROM solar_system_performance ssp WHERE ssp.solar_system_id = ss.id) as avg_performance_score,
    (SELECT MAX(energy_produced_kwh) FROM solar_system_performance ssp WHERE ssp.solar_system_id = ss.id AND ssp.date >= CURRENT_DATE - INTERVAL '30 days') as max_monthly_production,
    (SELECT COUNT(*) FROM maintenance_records mr WHERE mr.solar_system_id = ss.id AND mr.status = 'completed') as completed_maintenance_count,
    (SELECT COUNT(*) FROM service_tickets st WHERE st.solar_system_id = ss.id AND st.status = 'open') as open_service_tickets,
    (SELECT COUNT(*) FROM maintenance_schedules ms WHERE ms.solar_system_id = ss.id AND ms.is_active = true) as active_maintenance_schedules
FROM solar_systems ss
JOIN customers c ON ss.customer_id = c.id;

-- =====================================================
-- SAMPLE DATA FOR NEW FEATURES
-- =====================================================

-- Insert sample customer tags
INSERT INTO customer_tags (name, description, color) VALUES
('VIP Customer', 'High-value customers with premium service', '#FFD700'),
('Solar Pioneer', 'Early adopters of solar technology', '#32CD32'),
('Maintenance Required', 'Systems needing attention', '#FF6347'),
('Upsell Opportunity', 'Customers ready for upgrades', '#4169E1'),
('At Risk', 'Customers with potential churn risk', '#DC143C'),
('Referral Source', 'Customers who refer new business', '#20B2AA')
ON CONFLICT (name) DO NOTHING;

-- Insert sample maintenance schedules
INSERT INTO maintenance_schedules (solar_system_id, schedule_type, task_name, description, estimated_duration_hours, next_due_date) 
SELECT 
    ss.id,
    'annual',
    'Annual System Inspection',
    'Complete system health check including panels, inverter, and battery',
    2.0,
    ss.installation_date + INTERVAL '1 year'
FROM solar_systems ss
WHERE ss.installation_date <= CURRENT_DATE - INTERVAL '6 months'
ON CONFLICT DO NOTHING;

-- =====================================================
-- MIGRATION COMPLETION
-- =====================================================

-- Update migration record
UPDATE schema_migrations 
SET applied_at = CURRENT_TIMESTAMP 
WHERE version = '2024-01-advanced-features';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Advanced Features Migration completed successfully!';
    RAISE NOTICE 'New tables added: service_tickets, customer_portal_accounts, customer_lifetime_metrics, etc.';
    RAISE NOTICE 'Enhanced views created: dashboard_overview, customer_performance_summary, etc.';
    RAISE NOTICE 'Performance indexes and triggers added for optimal performance';
END $$;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify new tables exist
SELECT 
    table_name,
    CASE 
        WHEN table_name IN ('service_tickets', 'customer_portal_accounts', 'customer_lifetime_metrics', 
                           'solar_system_performance', 'maintenance_schedules', 'system_monitoring_data',
                           'service_contracts', 'invoices') 
        THEN '✅ NEW TABLE'
        ELSE '✅ EXISTING TABLE'
    END as status
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
    'customers', 'solar_systems', 'orders', 'products',
    'service_tickets', 'customer_portal_accounts', 'customer_lifetime_metrics',
    'solar_system_performance', 'maintenance_schedules', 'system_monitoring_data',
    'service_contracts', 'invoices'
)
ORDER BY table_name;

-- Verify new views exist
SELECT 
    table_name as view_name,
    '✅ NEW VIEW' as status
FROM information_schema.views 
WHERE table_schema = 'public' 
AND table_name IN ('dashboard_overview', 'customer_performance_summary', 'service_ticket_summary', 'solar_system_performance_summary')
ORDER BY table_name;
