-- =====================================================
-- UPS Systems Rescue Dashboard - PostgreSQL Database Schema
-- =====================================================
-- This schema supports all dashboard functionality including:
-- - Products & Inventory Management
-- - Customer & Solar System Management  
-- - Orders & Transaction Processing
-- - Analytics & Reporting
-- - User Management & Authentication
-- - Notifications & System Alerts
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. USERS & AUTHENTICATION
-- =====================================================

-- Users table for staff members
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'staff', -- admin, manager, staff
    status VARCHAR(20) NOT NULL DEFAULT 'active', -- active, inactive, suspended
    phone VARCHAR(20),
    avatar_url TEXT,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User sessions for authentication
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. COMPANY & SETTINGS
-- =====================================================

-- Company information
CREATE TABLE company_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    logo_url TEXT,
    currency VARCHAR(10) DEFAULT 'SLE',
    timezone VARCHAR(50) DEFAULT 'Africa/Freetown',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User preferences and settings
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'auto', -- light, dark, auto
    language VARCHAR(10) DEFAULT 'en',
    notifications_email BOOLEAN DEFAULT true,
    notifications_sms BOOLEAN DEFAULT false,
    notifications_order_updates BOOLEAN DEFAULT true,
    notifications_system_alerts BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. PRODUCTS & INVENTORY
-- =====================================================

-- Product categories
CREATE TABLE product_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES product_categories(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    category_id UUID REFERENCES product_categories(id),
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    cost_price DECIMAL(10,2),
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    min_stock_level INTEGER DEFAULT 5,
    status VARCHAR(20) DEFAULT 'active', -- active, inactive, out_of_stock
    weight_kg DECIMAL(8,3),
    dimensions_cm VARCHAR(50),
    warranty_months INTEGER,
    supplier_info TEXT,
    image_urls TEXT[], -- Array of image URLs
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product stock movements
CREATE TABLE product_stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    movement_type VARCHAR(20) NOT NULL, -- in, out, adjustment
    quantity INTEGER NOT NULL,
    reference_type VARCHAR(50), -- order, purchase, return, adjustment
    reference_id UUID,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4. CUSTOMERS & SOLAR SYSTEMS
-- =====================================================

-- Customers table
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_code VARCHAR(20) UNIQUE NOT NULL, -- CUST-001 format
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'USA',
    status VARCHAR(20) DEFAULT 'active', -- active, inactive, pending
    customer_type VARCHAR(20) DEFAULT 'residential', -- residential, commercial, industrial
    source VARCHAR(50), -- referral, website, cold_call, etc.
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer portal accounts for authentication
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

-- Solar system installations
CREATE TABLE solar_systems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    system_type VARCHAR(100) NOT NULL, -- Residential Solar + Battery, Commercial Solar, etc.
    capacity_kw DECIMAL(8,2) NOT NULL,
    battery_capacity_kwh DECIMAL(8,2),
    panel_count INTEGER,
    inverter_type VARCHAR(100),
    installation_date DATE NOT NULL,
    warranty_expiry DATE,
    status VARCHAR(20) DEFAULT 'operational', -- operational, maintenance, offline, decommissioned
    location_details TEXT,
    system_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance records
CREATE TABLE maintenance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    solar_system_id UUID REFERENCES solar_systems(id) ON DELETE CASCADE,
    maintenance_type VARCHAR(50) NOT NULL, -- routine, repair, emergency, upgrade
    description TEXT NOT NULL,
    scheduled_date DATE,
    completed_date DATE,
    status VARCHAR(20) DEFAULT 'scheduled', -- scheduled, in_progress, completed, cancelled
    technician_id UUID REFERENCES users(id),
    cost DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 5. ORDERS & TRANSACTIONS
-- =====================================================

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(20) UNIQUE NOT NULL, -- ORD-001 format
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    order_type VARCHAR(20) DEFAULT 'sale', -- sale, installation, maintenance, consultation
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, shipped, delivered, cancelled, refunded
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'pending', -- pending, paid, partial, failed
    payment_method VARCHAR(50),
    shipping_address TEXT,
    billing_address TEXT,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    service_name VARCHAR(255), -- For services without products
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order status history
CREATE TABLE order_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    notes TEXT,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 6. ANALYTICS & REPORTING
-- =====================================================

-- Revenue tracking
CREATE TABLE revenue_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    revenue_amount DECIMAL(12,2) NOT NULL,
    order_count INTEGER NOT NULL,
    customer_count INTEGER NOT NULL,
    average_order_value DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer analytics
CREATE TABLE customer_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    total_orders INTEGER DEFAULT 0,
    total_spent DECIMAL(12,2) DEFAULT 0,
    first_order_date DATE,
    last_order_date DATE,
    average_order_value DECIMAL(10,2),
    customer_lifetime_value DECIMAL(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product performance
CREATE TABLE product_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    total_sold INTEGER DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0,
    average_rating DECIMAL(3,2),
    review_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 7. NOTIFICATIONS & ALERTS
-- =====================================================

-- System notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(20) NOT NULL, -- info, warning, error, success
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
    read_status BOOLEAN DEFAULT false,
    action_url TEXT,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System alerts
CREATE TABLE system_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_type VARCHAR(50) NOT NULL, -- low_stock, maintenance_due, system_offline, etc.
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL, -- low, medium, high, critical
    status VARCHAR(20) DEFAULT 'active', -- active, acknowledged, resolved
    affected_entity_type VARCHAR(50), -- product, customer, order, system
    affected_entity_id UUID,
    acknowledged_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 8. AUDIT & LOGGING
-- =====================================================

-- Activity logs
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50), -- product, customer, order, etc.
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System logs
CREATE TABLE system_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    log_level VARCHAR(20) NOT NULL, -- debug, info, warning, error, critical
    message TEXT NOT NULL,
    context JSONB,
    stack_trace TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- PERFORMANCE INDEXES
-- =====================================================

-- Products
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_stock ON products(stock_quantity);

-- Orders
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_date ON orders(created_at);
CREATE INDEX idx_orders_payment ON orders(payment_status);

-- Customers
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_customers_code ON customers(customer_code);

-- Solar Systems
CREATE INDEX idx_solar_systems_customer ON solar_systems(customer_id);
CREATE INDEX idx_solar_systems_status ON solar_systems(status);
CREATE INDEX idx_solar_systems_installation ON solar_systems(installation_date);

-- Maintenance
CREATE INDEX idx_maintenance_system ON maintenance_records(solar_system_id);
CREATE INDEX idx_maintenance_status ON maintenance_records(status);
CREATE INDEX idx_maintenance_scheduled ON maintenance_records(scheduled_date);

-- Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read_status);
CREATE INDEX idx_notifications_type ON notifications(type);

-- Analytics
CREATE INDEX idx_revenue_tracking_date ON revenue_tracking(date);
CREATE INDEX idx_customer_analytics_customer ON customer_analytics(customer_id);
CREATE INDEX idx_product_performance_product ON product_performance(product_id);

-- =====================================================
-- TRIGGERS FOR DATA INTEGRITY
-- =====================================================

-- Update timestamps automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables with updated_at
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_solar_systems_updated_at BEFORE UPDATE ON solar_systems FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maintenance_records_updated_at BEFORE UPDATE ON maintenance_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_analytics_updated_at BEFORE UPDATE ON customer_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_product_performance_updated_at BEFORE UPDATE ON product_performance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA INSERTS
-- =====================================================

-- Insert default product categories
INSERT INTO product_categories (name, description) VALUES
('Solar Panels', 'High-efficiency solar panels for residential and commercial use'),
('Inverters', 'String inverters and microinverters for solar systems'),
('Batteries', 'Lithium-ion battery storage systems'),
('Mounting Systems', 'Roof and ground mounting solutions'),
('Solar Cables', 'UV-resistant cables and connectors'),
('Accessories', 'Additional components and tools');

-- Insert sample company settings
INSERT INTO company_settings (company_name, website, address, phone, email) VALUES
('UPS Systems Rescue', 'https://ups-systems.com', '123 Solar Street, San Francisco, CA 94105', '+1 (555) 123-4567', 'info@ups-systems.com');

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- Dashboard overview view
CREATE VIEW dashboard_overview AS
SELECT 
    (SELECT COUNT(*) FROM customers WHERE status = 'active') as active_customers,
    (SELECT COUNT(*) FROM orders WHERE status IN ('pending', 'processing')) as pending_orders,
    (SELECT COUNT(*) FROM products WHERE stock_quantity <= min_stock_level) as low_stock_items,
    (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as monthly_revenue;

-- Customer summary view
CREATE VIEW customer_summary AS
SELECT 
    c.id,
    c.customer_code,
    c.first_name,
    c.last_name,
    c.email,
    c.status,
    c.created_at,
    ss.system_type,
    ss.capacity_kw,
    ss.installation_date,
    ca.total_orders,
    ca.total_spent
FROM customers c
LEFT JOIN solar_systems ss ON c.id = ss.customer_id
LEFT JOIN customer_analytics ca ON c.id = ca.customer_id;

-- Product inventory view
CREATE VIEW product_inventory AS
SELECT 
    p.id,
    p.sku,
    p.name,
    pc.name as category,
    p.price,
    p.stock_quantity,
    p.min_stock_level,
    p.status,
    CASE 
        WHEN p.stock_quantity = 0 THEN 'Out of Stock'
        WHEN p.stock_quantity <= p.min_stock_level THEN 'Low Stock'
        ELSE 'In Stock'
    END as stock_status
FROM products p
JOIN product_categories pc ON p.category_id = pc.id;

-- =====================================================
-- SCHEMA COMPLETION
-- =====================================================

-- Grant permissions (adjust as needed for your setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;

COMMENT ON SCHEMA public IS 'UPS Systems Rescue Dashboard Database Schema';
COMMENT ON TABLE products IS 'Product catalog and inventory management';
COMMENT ON TABLE customers IS 'Customer information and solar system details';
COMMENT ON TABLE orders IS 'Sales orders and transactions';
COMMENT ON TABLE solar_systems IS 'Solar system installations and specifications';
COMMENT ON TABLE maintenance_records IS 'System maintenance and service records';
COMMENT ON TABLE revenue_tracking IS 'Daily revenue and analytics data';
COMMENT ON TABLE notifications IS 'User notifications and system alerts';
COMMENT ON TABLE activity_logs IS 'Audit trail for all system activities';
