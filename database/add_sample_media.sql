-- Add sample media to existing products
-- This will populate the new media fields with sample URLs so you can see the UI difference

-- Update existing products with sample media
UPDATE products 
SET 
  primary_image_url = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop',
  image_urls = ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1544191696-102dbdaeeaa5?w=800&h=600&fit=crop'
  ],
  video_urls = ARRAY[
    'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4'
  ],
  media_metadata = '{"description": "Sample solar panel images", "tags": ["solar", "renewable", "energy"]}'
WHERE name ILIKE '%solar panel%';

UPDATE products 
SET 
  primary_image_url = 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800&h=600&fit=crop',
  image_urls = ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1544191696-102dbdaeeaa5?w=800&h=600&fit=crop'
  ],
  video_urls = ARRAY[],
  media_metadata = '{"description": "Sample mounting system images", "tags": ["mounting", "installation"]}'
WHERE name ILIKE '%mounting%';

UPDATE products 
SET 
  primary_image_url = 'https://images.unsplash.com/photo-1544191696-102dbdaeeaa5?w=800&h=600&fit=crop',
  image_urls = ARRAY[
    'https://images.unsplash.com/photo-1544191696-102dbdaeeaa5?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop'
  ],
  video_urls = ARRAY[],
  media_metadata = '{"description": "Sample cable images", "tags": ["cables", "wiring"]}'
WHERE name ILIKE '%cable%';

UPDATE products 
SET 
  primary_image_url = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop',
  image_urls = ARRAY[
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop'
  ],
  video_urls = ARRAY[],
  media_metadata = '{"description": "Sample accessory images", "tags": ["accessories", "tools"]}'
WHERE name ILIKE '%tool%' OR name ILIKE '%kit%';

UPDATE products 
SET 
  primary_image_url = 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800&h=600&fit=crop',
  image_urls = ARRAY[
    'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1544191696-102dbdaeeaa5?w=800&h=600&fit=crop'
  ],
  video_urls = ARRAY[],
  media_metadata = '{"description": "Sample battery images", "tags": ["battery", "storage", "lithium"]}'
WHERE name ILIKE '%battery%';

-- Show the updated products
SELECT 
  name,
  primary_image_url,
  image_urls,
  video_urls,
  media_metadata
FROM products 
WHERE primary_image_url IS NOT NULL
ORDER BY name;
