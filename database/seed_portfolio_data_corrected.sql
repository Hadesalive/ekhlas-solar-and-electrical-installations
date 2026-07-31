-- Portfolio Projects Seeding Script - CORRECTED VERSION
-- This script populates the portfolio_projects table with sample data
-- Matches the actual table structure

-- Clear existing data
TRUNCATE portfolio_projects RESTART IDENTITY CASCADE;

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
  project_cost,
  annual_savings_amount,
  payback_period_years,
  rating,
  review_count,
  main_image_url,
  before_photos,
  after_photos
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
  45000.00,
  8500.00,
  5.3,
  4.9,
  28,
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ]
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
  280000.00,
  75000.00,
  3.7,
  4.8,
  15,
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ]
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
  68000.00,
  12000.00,
  5.7,
  5.0,
  12,
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ]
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
  32000.00,
  6400.00,
  5.0,
  4.7,
  19,
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ]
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
  150000.00,
  37500.00,
  4.0,
  4.6,
  22,
  'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ]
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
  18000.00,
  3600.00,
  5.0,
  4.9,
  31,
  'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
  ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80'
  ],
  ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=800&q=80'
  ]
);

-- Display summary
SELECT 
  'Portfolio Projects' as table_name,
  COUNT(*) as record_count
FROM portfolio_projects;
