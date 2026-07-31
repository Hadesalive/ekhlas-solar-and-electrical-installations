-- =====================================================
-- Product Media Enhancement Migration
-- =====================================================
-- This migration enhances the products table to better support
-- media management including videos and primary image selection
-- =====================================================

-- Add new media-related columns to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS primary_image_url TEXT,
ADD COLUMN IF NOT EXISTS video_urls TEXT[],
ADD COLUMN IF NOT EXISTS media_metadata JSONB;

-- Create an index on primary_image_url for faster queries
CREATE INDEX IF NOT EXISTS idx_products_primary_image ON products(primary_image_url);

-- Create a function to update primary image when image_urls change
CREATE OR REPLACE FUNCTION update_primary_image()
RETURNS TRIGGER AS $$
BEGIN
    -- If primary_image_url is not set and we have image_urls, set the first one as primary
    IF NEW.primary_image_url IS NULL AND array_length(NEW.image_urls, 1) > 0 THEN
        NEW.primary_image_url = NEW.image_urls[1];
    END IF;
    
    -- If primary_image_url is set but not in image_urls, clear it
    IF NEW.primary_image_url IS NOT NULL AND array_length(NEW.image_urls, 1) > 0 THEN
        IF NOT (NEW.primary_image_url = ANY(NEW.image_urls)) THEN
            NEW.primary_image_url = NULL;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update primary image
DROP TRIGGER IF EXISTS trigger_update_primary_image ON products;
CREATE TRIGGER trigger_update_primary_image
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_primary_image();

-- Create a view for products with media information
CREATE OR REPLACE VIEW products_with_media AS
SELECT 
    p.*,
    array_length(p.image_urls, 1) as image_count,
    array_length(p.video_urls, 1) as video_count,
    CASE 
        WHEN p.primary_image_url IS NOT NULL THEN p.primary_image_url
        WHEN array_length(p.image_urls, 1) > 0 THEN p.image_urls[1]
        ELSE NULL
    END as display_image
FROM products p;

-- Create a function to get product media summary
CREATE OR REPLACE FUNCTION get_product_media_summary(product_id UUID)
RETURNS TABLE(
    total_images INTEGER,
    total_videos INTEGER,
    primary_image TEXT,
    has_media BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(array_length(p.image_urls, 1), 0) as total_images,
        COALESCE(array_length(p.video_urls, 1), 0) as total_videos,
        p.primary_image_url as primary_image,
        (array_length(p.image_urls, 1) > 0 OR array_length(p.video_urls, 1) > 0) as has_media
    FROM products p
    WHERE p.id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Update existing products to set primary image if not set
UPDATE products 
SET primary_image_url = image_urls[1]
WHERE primary_image_url IS NULL 
AND array_length(image_urls, 1) > 0;

-- Add comments for documentation
COMMENT ON COLUMN products.primary_image_url IS 'Primary/featured image URL for the product';
COMMENT ON COLUMN products.video_urls IS 'Array of video URLs for product demonstrations';
COMMENT ON COLUMN products.media_metadata IS 'JSON metadata for media files (dimensions, duration, etc.)';
COMMENT ON FUNCTION update_primary_image() IS 'Automatically manages primary image selection';
COMMENT ON VIEW products_with_media IS 'Enhanced view of products with media information';
COMMENT ON FUNCTION get_product_media_summary(UUID) IS 'Returns media summary for a specific product';
