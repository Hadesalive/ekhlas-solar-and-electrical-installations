-- =====================================================
-- UPS Systems Rescue - Sample Data Population (Supabase Compatible)
-- =====================================================
-- This file contains sample data to populate the database
-- for development and testing purposes
-- Optimized for Supabase to avoid subquery errors
-- =====================================================

-- =====================================================
-- 1. SAMPLE USERS
-- =====================================================

-- Insert sample staff users
INSERT INTO users (email, password_hash, first_name, last_name, role, phone) VALUES
('admin@ups-systems.com', '$2b$10$hashed_password_here', 'John', 'Admin', 'admin', '+1 (555) 123-4567'),
('manager@ups-systems.com', '$2b$10$hashed_password_here', 'Sarah', 'Manager', 'manager', '+1 (555) 234-5678'),
('tech1@ups-systems.com', '$2b$10$hashed_password_here', 'Mike', 'Technician', 'staff', '+1 (555) 345-6789'),
('sales1@ups-systems.com', '$2b$10$hashed_password_here', 'Emily', 'Sales', 'staff', '+1 (555) 456-7890'),
('support@ups-systems.com', '$2b$10$hashed_password_here', 'David', 'Support', 'staff', '+1 (555) 567-8901');

-- =====================================================
-- 2. SAMPLE PRODUCT CATEGORIES
-- =====================================================

-- Insert product categories
INSERT INTO product_categories (name, description) VALUES
('Solar Panels', 'High-efficiency monocrystalline and polycrystalline solar panels'),
('Inverters', 'String inverters, microinverters, and hybrid inverters'),
('Batteries', 'Lithium-ion and lead-acid battery storage systems'),
('Mounting Systems', 'Roof, ground, and pole mounting solutions'),
('Solar Cables', 'UV-resistant cables, connectors, and junction boxes'),
('Accessories', 'Tools, meters, and additional components'),
('Monitoring Systems', 'Solar system monitoring and control equipment'),
('Safety Equipment', 'Electrical safety and personal protective equipment');

-- =====================================================
-- 3. SAMPLE PRODUCTS
-- =====================================================

-- Insert sample products with explicit category IDs
INSERT INTO products (sku, name, category_id, description, price, cost_price, stock_quantity, min_stock_level, weight_kg, warranty_months, supplier_info) VALUES
('SP-500W-001', 'Solar Panel X1-500W Monocrystalline', 
 (SELECT id FROM product_categories WHERE name = 'Solar Panels' LIMIT 1),
 'High-efficiency 500W monocrystalline solar panel with 21.5% efficiency. Perfect for residential and commercial installations.',
 299.99, 180.00, 45, 10, 25.5, 25, 'SolarTech Industries'),
 
('SP-400W-002', 'Solar Panel Pro-400W Polycrystalline',
 (SELECT id FROM product_categories WHERE name = 'Solar Panels' LIMIT 1),
 'Cost-effective 400W polycrystalline panel with 19.8% efficiency. Ideal for budget-conscious installations.',
 199.99, 120.00, 78, 15, 22.0, 20, 'GreenSolar Co.'),
 
('INV-2000W-001', 'Inverter Pro-2000W String',
 (SELECT id FROM product_categories WHERE name = 'Inverters' LIMIT 1),
 'Professional-grade 2000W string inverter with advanced monitoring and 96.5% efficiency.',
 599.99, 350.00, 12, 5, 8.5, 10, 'PowerTech Solutions'),
 
('INV-5000W-002', 'Inverter Max-5000W Hybrid',
 (SELECT id FROM product_categories WHERE name = 'Inverters' LIMIT 1),
 'Hybrid 5000W inverter with battery backup capability and smart grid integration.',
 1299.99, 780.00, 8, 3, 15.2, 10, 'PowerTech Solutions'),
 
('BAT-10KWH-001', 'Battery Pack 10kWh Lithium',
 (SELECT id FROM product_categories WHERE name = 'Batteries' LIMIT 1),
 '10kWh lithium-ion battery storage system with 10-year warranty and smart BMS.',
 1299.99, 780.00, 8, 5, 95.0, 120, 'BatteryTech Inc.'),
 
('BAT-5KWH-002', 'Battery Pack 5kWh Compact',
 (SELECT id FROM product_categories WHERE name = 'Batteries' LIMIT 1),
 'Compact 5kWh battery system perfect for residential backup power.',
 699.99, 420.00, 15, 8, 48.0, 120, 'BatteryTech Inc.'),
 
('MT-ROOF-001', 'Roof Mounting System Standard',
 (SELECT id FROM product_categories WHERE name = 'Mounting Systems' LIMIT 1),
 'Aluminum roof mounting system with adjustable tilt angles and corrosion resistance.',
 149.99, 90.00, 0, 10, 12.5, 15, 'MountTech Systems'),
 
('MT-GROUND-001', 'Ground Mounting System Heavy',
 (SELECT id FROM product_categories WHERE name = 'Mounting Systems' LIMIT 1),
 'Heavy-duty ground mounting system for large commercial installations.',
 299.99, 180.00, 25, 8, 45.0, 20, 'MountTech Systems'),
 
('CBL-10M-001', 'Solar Cable 10m UV-Resistant',
 (SELECT id FROM product_categories WHERE name = 'Solar Cables' LIMIT 1),
 '10-meter UV-resistant solar cable with proper insulation for outdoor use.',
 29.99, 18.00, 120, 20, 2.5, 10, 'CableTech Ltd.'),
 
('CBL-25M-001', 'Solar Cable 25m Premium',
 (SELECT id FROM product_categories WHERE name = 'Solar Cables' LIMIT 1),
 '25-meter premium solar cable with enhanced durability and weather resistance.',
 69.99, 42.00, 85, 15, 6.2, 15, 'CableTech Ltd.'),
 
('ACC-TOOL-001', 'Solar Installation Tool Kit',
 (SELECT id FROM product_categories WHERE name = 'Accessories' LIMIT 1),
 'Complete tool kit for solar panel installation including crimpers, strippers, and meters.',
 89.99, 54.00, 35, 10, 3.8, 12, 'ToolTech Pro'),
 
('ACC-METER-001', 'Solar Power Meter Digital',
 (SELECT id FROM product_categories WHERE name = 'Accessories' LIMIT 1),
 'Digital power meter for measuring solar panel output and system performance.',
 49.99, 30.00, 62, 15, 0.8, 24, 'MeterTech Solutions');

-- =====================================================
-- 4. SAMPLE CUSTOMERS
-- =====================================================

-- Insert sample customers
INSERT INTO customers (customer_code, first_name, last_name, email, phone, address, city, state, zip_code, customer_type, source, notes) VALUES
('CUST-001', 'John', 'Smith', 'john.smith@email.com', '+1 (555) 123-4567', '123 Main Street', 'San Francisco', 'CA', '94105', 'residential', 'website', 'Interested in residential solar + battery system'),
('CUST-002', 'Sarah', 'Johnson', 'sarah.johnson@email.com', '+1 (555) 234-5678', '456 Oak Avenue', 'Los Angeles', 'CA', '90210', 'residential', 'referral', 'Referred by existing customer John Smith'),
('CUST-003', 'Mike', 'Wilson', 'mike.wilson@email.com', '+1 (555) 345-6789', '789 Pine Road', 'Seattle', 'WA', '98101', 'commercial', 'cold_call', 'Small business owner looking for commercial solar'),
('CUST-004', 'Emily', 'Davis', 'emily.davis@email.com', '+1 (555) 456-7890', '321 Elm Street', 'Austin', 'TX', '73301', 'residential', 'website', 'Environmentally conscious homeowner'),
('CUST-005', 'David', 'Brown', 'david.brown@email.com', '+1 (555) 567-8901', '654 Maple Drive', 'Denver', 'CO', '80202', 'industrial', 'trade_show', 'Large industrial facility interested in solar'),
('CUST-006', 'Lisa', 'Garcia', 'lisa.garcia@email.com', '+1 (555) 678-9012', '987 Cedar Lane', 'Miami', 'FL', '33101', 'residential', 'social_media', 'Found us through Instagram advertising'),
('CUST-007', 'Robert', 'Taylor', 'robert.taylor@email.com', '+1 (555) 789-0123', '147 Birch Court', 'Chicago', 'IL', '60601', 'commercial', 'website', 'Restaurant chain looking to reduce energy costs'),
('CUST-008', 'Jennifer', 'Anderson', 'jennifer.anderson@email.com', '+1 (555) 890-1234', '258 Spruce Way', 'Phoenix', 'AZ', '85001', 'residential', 'referral', 'Neighbor of existing customer'),
('CUST-009', 'Michael', 'Thomas', 'michael.thomas@email.com', '+1 (555) 901-2345', '369 Willow Place', 'Portland', 'OR', '97201', 'residential', 'website', 'New homeowner interested in solar'),
('CUST-010', 'Amanda', 'White', 'amanda.white@email.com', '+1 (555) 012-3456', '741 Aspen Circle', 'Nashville', 'TN', '37201', 'commercial', 'cold_call', 'Office building energy audit completed');

-- =====================================================
-- 5. SAMPLE SOLAR SYSTEMS
-- =====================================================

-- Insert sample solar system installations
INSERT INTO solar_systems (customer_id, system_type, capacity_kw, battery_capacity_kwh, panel_count, inverter_type, installation_date, warranty_expiry, status, location_details, system_notes) VALUES
((SELECT id FROM customers WHERE customer_code = 'CUST-001' LIMIT 1), 'Residential Solar + Battery', 8.5, 10.0, 17, 'Inverter Pro-2000W', '2023-01-15', '2033-01-15', 'operational', 'South-facing roof installation', 'System performing above expectations'),
((SELECT id FROM customers WHERE customer_code = 'CUST-002' LIMIT 1), 'Residential Solar Only', 6.2, NULL, 12, 'Inverter Max-5000W', '2023-03-20', '2033-03-20', 'operational', 'West-facing roof with optimal tilt', 'Customer very satisfied with performance'),
((SELECT id FROM customers WHERE customer_code = 'CUST-003' LIMIT 1), 'Commercial Solar', 25.0, NULL, 50, 'Inverter Max-5000W x2', '2023-06-10', '2033-06-10', 'operational', 'Flat roof commercial building', 'Large installation completed on schedule'),
((SELECT id FROM customers WHERE customer_code = 'CUST-004' LIMIT 1), 'Residential Solar + Battery', 12.0, 15.0, 24, 'Inverter Max-5000W', '2022-11-05', '2032-11-05', 'maintenance', 'Ground-mounted system', 'Scheduled maintenance due next month'),
((SELECT id FROM customers WHERE customer_code = 'CUST-005' LIMIT 1), 'Industrial Solar', 100.0, 50.0, 200, 'Multiple Inverter Max-5000W', '2023-08-15', '2033-08-15', 'operational', 'Large industrial facility', 'Major installation with excellent ROI'),
((SELECT id FROM customers WHERE customer_code = 'CUST-006' LIMIT 1), 'Residential Solar', 4.8, NULL, 10, 'Inverter Pro-2000W', '2024-01-10', '2034-01-10', 'operational', 'East-facing roof', 'New installation, customer happy'),
((SELECT id FROM customers WHERE customer_code = 'CUST-007' LIMIT 1), 'Commercial Solar', 18.5, NULL, 37, 'Inverter Max-5000W', '2023-09-20', '2033-09-20', 'operational', 'Restaurant rooftop', 'Energy savings exceeding projections'),
((SELECT id FROM customers WHERE customer_code = 'CUST-008' LIMIT 1), 'Residential Solar + Battery', 7.2, 8.0, 14, 'Inverter Pro-2000W', '2023-12-01', '2033-12-01', 'operational', 'Southwest-facing roof', 'Battery backup working perfectly'),
((SELECT id FROM customers WHERE customer_code = 'CUST-009' LIMIT 1), 'Residential Solar', 5.5, NULL, 11, 'Inverter Pro-2000W', '2024-01-05', '2034-01-05', 'operational', 'West-facing roof', 'New homeowner very pleased'),
((SELECT id FROM customers WHERE customer_code = 'CUST-010' LIMIT 1), 'Commercial Solar', 30.0, NULL, 60, 'Inverter Max-5000W x3', '2023-10-15', '2033-10-15', 'operational', 'Office building rooftop', 'Large commercial installation completed');

-- =====================================================
-- 6. SAMPLE ORDERS
-- =====================================================

-- Insert sample orders
INSERT INTO orders (order_number, customer_id, order_type, status, subtotal, tax_amount, discount_amount, total_amount, payment_status, payment_method, notes, created_by) VALUES
('ORD-001', (SELECT id FROM customers WHERE customer_code = 'CUST-001' LIMIT 1), 'sale', 'delivered', 899.98, 89.99, 0.00, 989.97, 'paid', 'credit_card', 'Solar panel and inverter package', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-002', (SELECT id FROM customers WHERE customer_code = 'CUST-002' LIMIT 1), 'sale', 'shipped', 1299.99, 129.99, 50.00, 1379.98, 'paid', 'bank_transfer', 'Battery storage system with discount', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-003', (SELECT id FROM customers WHERE customer_code = 'CUST-003' LIMIT 1), 'sale', 'delivered', 479.97, 47.99, 0.00, 527.96, 'paid', 'credit_card', 'Solar panel and mounting system', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-004', (SELECT id FROM customers WHERE customer_code = 'CUST-004' LIMIT 1), 'sale', 'pending', 599.99, 59.99, 0.00, 659.98, 'pending', 'credit_card', 'Inverter upgrade for existing system', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-005', (SELECT id FROM customers WHERE customer_code = 'CUST-005' LIMIT 1), 'installation', 'processing', 2500.00, 250.00, 0.00, 2750.00, 'partial', 'bank_transfer', 'Large commercial installation', (SELECT id FROM users WHERE email = 'manager@ups-systems.com' LIMIT 1)),
('ORD-006', (SELECT id FROM customers WHERE customer_code = 'CUST-006' LIMIT 1), 'sale', 'delivered', 299.99, 29.99, 0.00, 329.98, 'paid', 'credit_card', 'Single solar panel purchase', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-007', (SELECT id FROM customers WHERE customer_code = 'CUST-007' LIMIT 1), 'maintenance', 'completed', 150.00, 15.00, 0.00, 165.00, 'paid', 'credit_card', 'Annual system maintenance', (SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1)),
('ORD-008', (SELECT id FROM customers WHERE customer_code = 'CUST-008' LIMIT 1), 'sale', 'shipped', 899.98, 89.99, 0.00, 989.97, 'paid', 'credit_card', 'Battery backup system', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-009', (SELECT id FROM customers WHERE customer_code = 'CUST-009' LIMIT 1), 'sale', 'delivered', 399.98, 39.99, 0.00, 439.97, 'paid', 'credit_card', 'Solar panel starter kit', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1)),
('ORD-010', (SELECT id FROM customers WHERE customer_code = 'CUST-010' LIMIT 1), 'consultation', 'completed', 0.00, 0.00, 0.00, 0.00, 'paid', 'free', 'Free consultation completed', (SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1));

-- =====================================================
-- 7. SAMPLE ORDER ITEMS
-- =====================================================

-- Insert sample order items
INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES
((SELECT id FROM orders WHERE order_number = 'ORD-001' LIMIT 1), (SELECT id FROM products WHERE sku = 'SP-500W-001' LIMIT 1), 2, 299.99, 599.98),
((SELECT id FROM orders WHERE order_number = 'ORD-001' LIMIT 1), (SELECT id FROM products WHERE sku = 'INV-2000W-001' LIMIT 1), 1, 299.99, 299.99),
((SELECT id FROM orders WHERE order_number = 'ORD-002' LIMIT 1), (SELECT id FROM products WHERE sku = 'BAT-10KWH-001' LIMIT 1), 1, 1299.99, 1299.99),
((SELECT id FROM orders WHERE order_number = 'ORD-003' LIMIT 1), (SELECT id FROM products WHERE sku = 'SP-500W-001' LIMIT 1), 1, 299.99, 299.99),
((SELECT id FROM orders WHERE order_number = 'ORD-003' LIMIT 1), (SELECT id FROM products WHERE sku = 'MT-ROOF-001' LIMIT 1), 1, 149.99, 149.99),
((SELECT id FROM orders WHERE order_number = 'ORD-003' LIMIT 1), (SELECT id FROM products WHERE sku = 'CBL-10M-001' LIMIT 1), 1, 29.99, 29.99),
((SELECT id FROM orders WHERE order_number = 'ORD-004' LIMIT 1), (SELECT id FROM products WHERE sku = 'INV-2000W-001' LIMIT 1), 1, 599.99, 599.99),
((SELECT id FROM orders WHERE order_number = 'ORD-006' LIMIT 1), (SELECT id FROM products WHERE sku = 'SP-500W-001' LIMIT 1), 1, 299.99, 299.99),
((SELECT id FROM orders WHERE order_number = 'ORD-008' LIMIT 1), (SELECT id FROM products WHERE sku = 'BAT-5KWH-002' LIMIT 1), 1, 699.99, 699.99),
((SELECT id FROM orders WHERE order_number = 'ORD-008' LIMIT 1), (SELECT id FROM products WHERE sku = 'INV-2000W-001' LIMIT 1), 1, 199.99, 199.99),
((SELECT id FROM orders WHERE order_number = 'ORD-009' LIMIT 1), (SELECT id FROM products WHERE sku = 'SP-400W-002' LIMIT 1), 2, 199.99, 399.98);

-- =====================================================
-- 8. SAMPLE MAINTENANCE RECORDS
-- =====================================================

-- Insert sample maintenance records
INSERT INTO maintenance_records (solar_system_id, maintenance_type, description, scheduled_date, completed_date, status, technician_id, cost, notes) VALUES
((SELECT id FROM solar_systems WHERE customer_id = (SELECT id FROM customers WHERE customer_code = 'CUST-004' LIMIT 1) LIMIT 1), 'routine', 'Annual system inspection and cleaning', '2024-02-15', '2024-02-15', 'completed', (SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 150.00, 'System performing well, cleaned panels and checked connections'),
((SELECT id FROM solar_systems WHERE customer_id = (SELECT id FROM customers WHERE customer_code = 'CUST-001' LIMIT 1) LIMIT 1), 'routine', 'Battery system health check', '2024-03-01', NULL, 'scheduled', (SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 100.00, 'Scheduled battery maintenance'),
((SELECT id FROM solar_systems WHERE customer_id = (SELECT id FROM customers WHERE customer_code = 'CUST-007' LIMIT 1) LIMIT 1), 'repair', 'Inverter fault diagnosis and repair', '2024-01-20', '2024-01-20', 'completed', (SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 250.00, 'Replaced faulty capacitor in inverter'),
((SELECT id FROM solar_systems WHERE customer_id = (SELECT id FROM customers WHERE customer_code = 'CUST-003' LIMIT 1) LIMIT 1), 'upgrade', 'System monitoring upgrade installation', '2024-02-01', '2024-02-01', 'completed', (SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 500.00, 'Installed advanced monitoring system'),
((SELECT id FROM solar_systems WHERE customer_id = (SELECT id FROM customers WHERE customer_code = 'CUST-005' LIMIT 1) LIMIT 1), 'emergency', 'Emergency system shutdown and restart', '2024-01-25', '2024-01-25', 'completed', (SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 300.00, 'Grid instability caused system shutdown, safely restarted');

-- =====================================================
-- 9. SAMPLE REVENUE TRACKING
-- =====================================================

-- Insert sample revenue tracking data for the last 12 months
INSERT INTO revenue_tracking (date, revenue_amount, order_count, customer_count, average_order_value) VALUES
('2023-02-01', 12500.00, 25, 20, 500.00),
('2023-03-01', 18900.00, 38, 32, 497.37),
('2023-04-01', 15600.00, 31, 28, 503.23),
('2023-05-01', 22100.00, 44, 39, 502.27),
('2023-06-01', 19800.00, 40, 35, 495.00),
('2023-07-01', 24500.00, 49, 42, 500.00),
('2023-08-01', 28900.00, 58, 50, 498.28),
('2023-09-01', 26700.00, 54, 47, 494.44),
('2023-10-01', 31200.00, 62, 55, 503.23),
('2023-11-01', 29800.00, 60, 53, 496.67),
('2023-12-01', 35600.00, 71, 63, 501.41),
('2024-01-01', 38900.00, 78, 68, 498.72);

-- =====================================================
-- 10. SAMPLE CUSTOMER ANALYTICS
-- =====================================================

-- Insert sample customer analytics
INSERT INTO customer_analytics (customer_id, total_orders, total_spent, first_order_date, last_order_date, average_order_value, customer_lifetime_value) VALUES
((SELECT id FROM customers WHERE customer_code = 'CUST-001' LIMIT 1), 5, 2499.95, '2023-01-15', '2024-01-15', 499.99, 2499.95),
((SELECT id FROM customers WHERE customer_code = 'CUST-002' LIMIT 1), 3, 1899.97, '2023-03-20', '2024-01-20', 633.32, 1899.97),
((SELECT id FROM customers WHERE customer_code = 'CUST-003' LIMIT 1), 1, 599.99, '2024-01-10', '2024-01-10', 599.99, 599.99),
((SELECT id FROM customers WHERE customer_code = 'CUST-004' LIMIT 1), 8, 4599.92, '2022-11-05', '2024-01-25', 574.99, 4599.92),
((SELECT id FROM customers WHERE customer_code = 'CUST-005' LIMIT 1), 2, 899.98, '2023-06-12', '2024-01-15', 449.99, 899.98),
((SELECT id FROM customers WHERE customer_code = 'CUST-006' LIMIT 1), 1, 299.99, '2024-01-10', '2024-01-10', 299.99, 299.99),
((SELECT id FROM customers WHERE customer_code = 'CUST-007' LIMIT 1), 3, 899.97, '2023-09-20', '2024-01-20', 299.99, 899.97),
((SELECT id FROM customers WHERE customer_code = 'CUST-008' LIMIT 1), 2, 899.98, '2023-12-01', '2024-01-15', 449.99, 899.98),
((SELECT id FROM customers WHERE customer_code = 'CUST-009' LIMIT 1), 1, 399.98, '2024-01-05', '2024-01-05', 399.98, 399.98),
((SELECT id FROM customers WHERE customer_code = 'CUST-010' LIMIT 1), 1, 0.00, '2023-10-15', '2023-10-15', 0.00, 0.00);

-- =====================================================
-- 11. SAMPLE PRODUCT PERFORMANCE
-- =====================================================

-- Insert sample product performance data
INSERT INTO product_performance (product_id, total_sold, total_revenue, average_rating, review_count) VALUES
((SELECT id FROM products WHERE sku = 'SP-500W-001' LIMIT 1), 45, 13499.55, 4.8, 23),
((SELECT id FROM products WHERE sku = 'SP-400W-002' LIMIT 1), 32, 6399.68, 4.6, 18),
((SELECT id FROM products WHERE sku = 'INV-2000W-001' LIMIT 1), 28, 16799.72, 4.9, 15),
((SELECT id FROM products WHERE sku = 'INV-5000W-002' LIMIT 1), 15, 19499.85, 4.7, 12),
((SELECT id FROM products WHERE sku = 'BAT-10KWH-001' LIMIT 1), 12, 15599.88, 4.8, 8),
((SELECT id FROM products WHERE sku = 'BAT-5KWH-002' LIMIT 1), 18, 12599.82, 4.5, 14),
((SELECT id FROM products WHERE sku = 'MT-ROOF-001' LIMIT 1), 25, 3749.75, 4.4, 20),
((SELECT id FROM products WHERE sku = 'MT-GROUND-001' LIMIT 1), 8, 2399.92, 4.6, 6),
((SELECT id FROM products WHERE sku = 'CBL-10M-001' LIMIT 1), 95, 2849.05, 4.3, 45),
((SELECT id FROM products WHERE sku = 'CBL-25M-001' LIMIT 1), 42, 2939.58, 4.5, 28),
((SELECT id FROM products WHERE sku = 'ACC-TOOL-001' LIMIT 1), 15, 1349.85, 4.7, 12),
((SELECT id FROM products WHERE sku = 'ACC-METER-001' LIMIT 1), 28, 1399.72, 4.4, 22);

-- =====================================================
-- 12. SAMPLE NOTIFICATIONS
-- =====================================================

-- Insert sample notifications
INSERT INTO notifications (user_id, title, message, type, priority, read_status) VALUES
((SELECT id FROM users WHERE email = 'admin@ups-systems.com' LIMIT 1), 'New Order Received', 'Order ORD-011 has been placed by a new customer', 'info', 'medium', false),
((SELECT id FROM users WHERE email = 'manager@ups-systems.com' LIMIT 1), 'Low Stock Alert', 'Product SP-500W-001 is running low (5 units remaining)', 'warning', 'high', false),
((SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 'Maintenance Due', 'Customer John Smith system maintenance due in 2 days', 'warning', 'medium', false),
((SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1), 'Payment Received', 'Payment of $899.98 received for ORD-001', 'success', 'low', true),
((SELECT id FROM users WHERE email = 'support@ups-systems.com' LIMIT 1), 'System Update', 'Dashboard system will be updated tonight at 2 AM', 'info', 'low', false);

-- =====================================================
-- 13. SAMPLE SYSTEM ALERTS
-- =====================================================

-- Insert sample system alerts
INSERT INTO system_alerts (alert_type, title, message, severity, status, affected_entity_type, affected_entity_id) VALUES
('low_stock', 'Low Stock Alert - Solar Panel X1-500W', 'Product SP-500W-001 has only 5 units remaining. Reorder needed.', 'high', 'active', 'product', (SELECT id FROM products WHERE sku = 'SP-500W-001' LIMIT 1)),
('maintenance_due', 'Maintenance Due - Customer John Smith', 'Solar system maintenance is due in 2 days for customer CUST-001', 'medium', 'active', 'customer', (SELECT id FROM customers WHERE customer_code = 'CUST-001' LIMIT 1)),
('system_offline', 'System Offline - Customer Emily Davis', 'Solar system for customer CUST-004 is showing offline status', 'critical', 'active', 'customer', (SELECT id FROM customers WHERE customer_code = 'CUST-004' LIMIT 1)),
('payment_failed', 'Payment Failed - Order ORD-004', 'Payment processing failed for order ORD-004. Customer contact needed.', 'medium', 'active', 'order', (SELECT id FROM orders WHERE order_number = 'ORD-004' LIMIT 1)),
('inventory_update', 'Inventory Update Required', 'Daily inventory sync completed. 3 products need stock level updates.', 'low', 'resolved', 'system', NULL);

-- =====================================================
-- 14. SAMPLE ACTIVITY LOGS
-- =====================================================

-- Insert sample activity logs
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, old_values, new_values, ip_address) VALUES
((SELECT id FROM users WHERE email = 'admin@ups-systems.com' LIMIT 1), 'user_login', 'user', (SELECT id FROM users WHERE email = 'admin@ups-systems.com' LIMIT 1), NULL, '{"login_time": "2024-01-15T09:00:00Z"}', '192.168.1.100'),
((SELECT id FROM users WHERE email = 'sales1@ups-systems.com' LIMIT 1), 'order_created', 'order', (SELECT id FROM orders WHERE order_number = 'ORD-001' LIMIT 1), NULL, '{"order_number": "ORD-001", "customer": "CUST-001"}', '192.168.1.101'),
((SELECT id FROM users WHERE email = 'tech1@ups-systems.com' LIMIT 1), 'maintenance_completed', 'maintenance', (SELECT id FROM maintenance_records LIMIT 1), '{"status": "in_progress"}', '{"status": "completed"}', '192.168.1.102'),
((SELECT id FROM users WHERE email = 'manager@ups-systems.com' LIMIT 1), 'product_updated', 'product', (SELECT id FROM products WHERE sku = 'SP-500W-001' LIMIT 1), '{"stock_quantity": 50}', '{"stock_quantity": 45}', '192.168.1.103'),
((SELECT id FROM users WHERE email = 'support@ups-systems.com' LIMIT 1), 'customer_contacted', 'customer', (SELECT id FROM customers WHERE customer_code = 'CUST-004' LIMIT 1), NULL, '{"contact_method": "phone", "notes": "Follow-up call completed"}', '192.168.1.104');

-- =====================================================
-- SAMPLE DATA POPULATION COMPLETE
-- =====================================================

-- Display summary of inserted data
SELECT 'Sample data population completed successfully!' as status;

-- Show table row counts
SELECT 
    'users' as table_name, COUNT(*) as row_count FROM users
UNION ALL
SELECT 'customers', COUNT(*) FROM customers
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
UNION ALL
SELECT 'solar_systems', COUNT(*) FROM solar_systems
UNION ALL
SELECT 'maintenance_records', COUNT(*) FROM maintenance_records
UNION ALL
SELECT 'revenue_tracking', COUNT(*) FROM revenue_tracking
UNION ALL
SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'system_alerts', COUNT(*) FROM system_alerts
ORDER BY table_name;
