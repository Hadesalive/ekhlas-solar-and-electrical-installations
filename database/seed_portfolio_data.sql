-- Portfolio Projects Seeding Script
-- This script populates the portfolio_projects table with sample data

-- First, let's create the tables if they don't exist
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL,
  location VARCHAR(255),
  completion_date DATE,
  status VARCHAR(20) DEFAULT 'published',
  
  -- Technical specs
  system_size_kw DECIMAL(8,2),
  panel_count INTEGER,
  battery_capacity_kwh DECIMAL(8,2),
  installation_duration_days INTEGER,
  warranty_years INTEGER,
  
  -- Financial
  project_cost DECIMAL(12,2),
  annual_savings_amount DECIMAL(12,2),
  payback_period_years DECIMAL(5,2),
  
  -- Social proof
  rating DECIMAL(3,2),
  review_count INTEGER DEFAULT 0,
  
  -- Customer info
  customer_name VARCHAR(255),
  customer_type VARCHAR(100),
  testimonial TEXT,
  
  -- Media
  main_image_url TEXT,
  before_photos TEXT[],
  after_photos TEXT[],
  
  -- Performance metrics
  energy_generated_kwh_monthly DECIMAL(10,2),
  carbon_offset_tons_yearly DECIMAL(8,2),
  system_efficiency_percentage DECIMAL(5,2),
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID DEFAULT '00000000-0000-0000-0000-000000000000' -- Default admin user
);

-- Create features table
CREATE TABLE IF NOT EXISTS portfolio_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES portfolio_projects(id) ON DELETE CASCADE,
  feature_name VARCHAR(255) NOT NULL
);

-- Create testimonials table
CREATE TABLE IF NOT EXISTS portfolio_testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES portfolio_projects(id) ON DELETE CASCADE,
  customer_name VARCHAR(255),
  testimonial TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Clear existing data
TRUNCATE portfolio_features, portfolio_testimonials, portfolio_projects RESTART IDENTITY CASCADE;

-- Insert sample portfolio projects
INSERT INTO portfolio_projects (
  id,
  title,
  description,
  category,
  location,
  completion_date,
  status,
  system_size_kw,
  panel_count,
  battery_capacity_kwh,
  installation_duration_days,
  warranty_years,
  project_cost,
  annual_savings_amount,
  payback_period_years,
  rating,
  review_count,
  customer_name,
  customer_type,
  testimonial,
  main_image_url,
  before_photos,
  after_photos,
  energy_generated_kwh_monthly,
  carbon_offset_tons_yearly,
  system_efficiency_percentage
) VALUES 
(
  '550e8400-e29b-41d4-a716-446655440001',
  'Modern Residential Solar Installation',
  'Complete solar panel system for a 4-bedroom family home with battery backup and smart monitoring. This project showcases our expertise in residential solar solutions, featuring high-efficiency panels, smart energy management, and seamless grid integration. The system includes advanced monitoring capabilities that allow homeowners to track their energy production and consumption in real-time through a mobile app.',
  'Residential',
  'Freetown, Sierra Leone',
  '2024-12-15',
  'published',
  8.5,
  24,
  10.0,
  5,
  25,
  45000.00,
  8500.00,
  5.3,
  4.9,
  28,
  'Ahmed & Fatima Kamara',
  'Residential',
  'The solar installation has completely transformed our energy costs. We went from paying NLe 1,000 monthly to just NLe 150. The smart monitoring app helps us track our energy usage and savings in real-time. The installation was professional and completed in just 5 days with minimal disruption to our daily routine.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  1041.67,
  8.5,
  95.2
),
(
  '550e8400-e29b-41d4-a716-446655440002',
  'Commercial Solar Farm',
  'Large-scale solar installation for industrial facility with advanced energy management system. This commercial project demonstrates our capability to handle complex industrial installations with minimal disruption to business operations. The system includes sophisticated load balancing, peak shaving capabilities, and remote monitoring for optimal performance.',
  'Commercial',
  'Bo, Sierra Leone',
  '2024-11-20',
  'published',
  50.0,
  140,
  100.0,
  12,
  25,
  280000.00,
  75000.00,
  3.7,
  4.8,
  15,
  'Bo Industrial Complex',
  'Commercial',
  'The solar farm has significantly reduced our operational costs and improved our sustainability metrics. The energy management system provides real-time insights into our power consumption patterns. We''ve seen a 90% reduction in our electricity bills and the system has been running flawlessly since installation.',
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  5416.67,
  44.0,
  93.8
),
(
  '550e8400-e29b-41d4-a716-446655440003',
  'Off-Grid Solar System',
  'Complete off-grid solution for remote location with solar panels and large battery storage. This project demonstrates our expertise in designing and installing reliable off-grid systems for areas without access to the main power grid. The system includes water pumping capabilities and comprehensive lighting solutions.',
  'Off-Grid',
  'Kenema, Sierra Leone',
  '2024-10-10',
  'published',
  12.0,
  36,
  20.0,
  8,
  25,
  68000.00,
  12000.00,
  5.7,
  5.0,
  12,
  'Kenema Community Center',
  'Community',
  'This off-grid system has been a game-changer for our community center. We now have reliable power 24/7, including water pumping for our agricultural projects. The system has been incredibly reliable even during the rainy season.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  1000.00,
  6.8,
  94.5
),
(
  '550e8400-e29b-41d4-a716-446655440004',
  'Solar Water Pumping System',
  'Solar-powered water pumping solution for agricultural and community water needs. This specialized system provides reliable water access for farming and community use, featuring automated controls and low maintenance requirements.',
  'Water Pumping',
  'Makeni, Sierra Leone',
  '2024-09-15',
  'published',
  5.0,
  14,
  8.0,
  4,
  20,
  32000.00,
  6400.00,
  5.0,
  4.7,
  19,
  'Makeni Agricultural Cooperative',
  'Agricultural',
  'The solar water pumping system has revolutionized our farming operations. We can now irrigate our fields consistently throughout the year, leading to increased crop yields. The system is very low maintenance and has been running perfectly.',
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  416.67,
  3.4,
  92.1
),
(
  '550e8400-e29b-41d4-a716-446655440005',
  'Hybrid Solar Installation',
  'Combined solar and backup generator system for critical infrastructure. This hybrid solution ensures uninterrupted power supply for essential services, featuring automatic switching between solar and backup power sources.',
  'Hybrid',
  'Koidu, Sierra Leone',
  '2024-08-25',
  'published',
  25.0,
  70,
  50.0,
  10,
  25,
  150000.00,
  37500.00,
  4.0,
  4.6,
  22,
  'Koidu Medical Center',
  'Healthcare',
  'The hybrid system has been crucial for our medical center. We have reliable power 24/7, which is essential for patient care. The automatic switching is seamless and we''ve seen significant cost savings while maintaining power reliability.',
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  2083.33,
  17.0,
  91.5
),
(
  '550e8400-e29b-41d4-a716-446655440006',
  'Solar Street Lighting',
  'Complete solar street lighting solution for community safety and development. This project provides reliable street lighting for community safety, featuring LED lights, motion sensors, and automatic control systems.',
  'Street Lighting',
  'Port Loko, Sierra Leone',
  '2024-07-30',
  'published',
  3.0,
  8,
  4.0,
  3,
  15,
  18000.00,
  3600.00,
  5.0,
  4.9,
  31,
  'Port Loko Municipal Council',
  'Municipal',
  'The solar street lighting has significantly improved safety in our community. The motion sensors provide efficient lighting and the system has been maintenance-free. Our residents feel much safer walking at night.',
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  250.00,
  2.0,
  89.7
);

-- Insert features for each project
INSERT INTO portfolio_features (project_id, feature_name) VALUES
-- Project 1: Residential
('550e8400-e29b-41d4-a716-446655440001', 'Solar Panels'),
('550e8400-e29b-41d4-a716-446655440001', 'Battery Backup'),
('550e8400-e29b-41d4-a716-446655440001', 'Smart Monitoring'),
('550e8400-e29b-41d4-a716-446655440001', 'Grid Integration'),
('550e8400-e29b-41d4-a716-446655440001', 'Mobile App Control'),
('550e8400-e29b-41d4-a716-446655440001', 'Energy Analytics'),

-- Project 2: Commercial
('550e8400-e29b-41d4-a716-446655440002', 'Solar Farm'),
('550e8400-e29b-41d4-a716-446655440002', 'Energy Management'),
('550e8400-e29b-41d4-a716-446655440002', 'Industrial Scale'),
('550e8400-e29b-41d4-a716-446655440002', 'Remote Monitoring'),
('550e8400-e29b-41d4-a716-446655440002', 'Load Balancing'),
('550e8400-e29b-41d4-a716-446655440002', 'Peak Shaving'),

-- Project 3: Off-Grid
('550e8400-e29b-41d4-a716-446655440003', 'Off-Grid System'),
('550e8400-e29b-41d4-a716-446655440003', 'Large Battery Bank'),
('550e8400-e29b-41d4-a716-446655440003', 'Water Pumping'),
('550e8400-e29b-41d4-a716-446655440003', 'Lighting'),
('550e8400-e29b-41d4-a716-446655440003', 'Community Power'),

-- Project 4: Water Pumping
('550e8400-e29b-41d4-a716-446655440004', 'Solar Pumps'),
('550e8400-e29b-41d4-a716-446655440004', 'Water Storage'),
('550e8400-e29b-41d4-a716-446655440004', 'Automated Control'),
('550e8400-e29b-41d4-a716-446655440004', 'Low Maintenance'),
('550e8400-e29b-41d4-a716-446655440004', 'Agricultural Use'),

-- Project 5: Hybrid
('550e8400-e29b-41d4-a716-446655440005', 'Solar + Generator'),
('550e8400-e29b-41d4-a716-446655440005', 'Automatic Switching'),
('550e8400-e29b-41d4-a716-446655440005', 'Critical Load Support'),
('550e8400-e29b-41d4-a716-446655440005', '24/7 Power'),
('550e8400-e29b-41d4-a716-446655440005', 'Healthcare Grade'),

-- Project 6: Street Lighting
('550e8400-e29b-41d4-a716-446655440006', 'LED Street Lights'),
('550e8400-e29b-41d4-a716-446655440006', 'Motion Sensors'),
('550e8400-e29b-41d4-a716-446655440006', 'Automatic Control'),
('550e8400-e29b-41d4-a716-446655440006', 'Zero Maintenance'),
('550e8400-e29b-41d4-a716-446655440006', 'Community Safety');

-- Insert testimonials
INSERT INTO portfolio_testimonials (project_id, customer_name, testimonial, rating) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Ahmed Kamara', 'The solar installation has completely transformed our energy costs. We went from paying NLe 1,000 monthly to just NLe 150. The smart monitoring app helps us track our energy usage and savings in real-time.', 5),
('550e8400-e29b-41d4-a716-446655440001', 'Fatima Kamara', 'Professional installation and excellent customer service. The system has been running perfectly since day one.', 5),
('550e8400-e29b-41d4-a716-446655440002', 'Bo Industrial Complex', 'The solar farm has significantly reduced our operational costs and improved our sustainability metrics. The energy management system provides real-time insights into our power consumption patterns.', 5),
('550e8400-e29b-41d4-a716-446655440003', 'Kenema Community Center', 'This off-grid system has been a game-changer for our community center. We now have reliable power 24/7, including water pumping for our agricultural projects.', 5),
('550e8400-e29b-41d4-a716-446655440004', 'Makeni Agricultural Cooperative', 'The solar water pumping system has revolutionized our farming operations. We can now irrigate our fields consistently throughout the year, leading to increased crop yields.', 5),
('550e8400-e29b-41d4-a716-446655440005', 'Koidu Medical Center', 'The hybrid system has been crucial for our medical center. We have reliable power 24/7, which is essential for patient care.', 5),
('550e8400-e29b-41d4-a716-446655440006', 'Port Loko Municipal Council', 'The solar street lighting has significantly improved safety in our community. The motion sensors provide efficient lighting and the system has been maintenance-free.', 5);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_category ON portfolio_projects(category);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_status ON portfolio_projects(status);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_location ON portfolio_projects(location);
CREATE INDEX IF NOT EXISTS idx_portfolio_features_project_id ON portfolio_features(project_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_testimonials_project_id ON portfolio_testimonials(project_id);

-- Display summary
SELECT 
  'Portfolio Projects' as table_name,
  COUNT(*) as record_count
FROM portfolio_projects
UNION ALL
SELECT 
  'Portfolio Features' as table_name,
  COUNT(*) as record_count
FROM portfolio_features
UNION ALL
SELECT 
  'Portfolio Testimonials' as table_name,
  COUNT(*) as record_count
FROM portfolio_testimonials;
