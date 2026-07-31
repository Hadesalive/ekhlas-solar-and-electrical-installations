-- Quick test: Add one sample image to all products
-- This will immediately show the difference between generic icons and real images

UPDATE products 
SET 
  primary_image_url = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop',
  image_urls = ARRAY['https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=600&fit=crop'],
  video_urls = ARRAY[],
  media_metadata = '{"description": "Sample solar energy image", "tags": ["solar", "renewable"]}'
WHERE primary_image_url IS NULL;

-- Verify the update
SELECT 
  name,
  primary_image_url,
  image_urls
FROM products 
LIMIT 5;
