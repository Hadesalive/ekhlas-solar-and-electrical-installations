"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Add, Edit } from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProductMediaUpload, ProductMedia } from "@/components/ui/product-media-upload";
import { useCreateProduct, useUpdateProduct, useProductCategories } from "@/hooks/useQueries";
import { Product } from "@/types/database";

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
}

export default function ProductFormModal({ open, editingProduct, onClose }: ProductFormModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category_id: "",
    price: "",
    cost_price: "",
    stock_quantity: "",
    min_stock_level: "",
    description: ""
  });

  const [productMedia, setProductMedia] = useState<ProductMedia[]>([]);

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: categories = [] } = useProductCategories();

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        sku: editingProduct.sku || "",
        category_id: editingProduct.category_id,
        price: editingProduct.price.toString(),
        cost_price: editingProduct.cost_price?.toString() || "",
        stock_quantity: editingProduct.stock_quantity.toString(),
        min_stock_level: editingProduct.min_stock_level.toString(),
        description: editingProduct.description || ""
      });

      if (editingProduct.image_urls && editingProduct.image_urls.length > 0) {
        setProductMedia(editingProduct.image_urls.map((url, index) => ({
          id: `existing-${index}`,
          url,
          type: 'image' as const,
          alt: `${editingProduct.name} image ${index + 1}`,
          isPrimary: url === editingProduct.primary_image_url || index === 0
        })));
      } else {
        setProductMedia([]);
      }
    } else {
      setFormData({
        name: "",
        sku: "",
        category_id: "",
        price: "",
        cost_price: "",
        stock_quantity: "",
        min_stock_level: "",
        description: ""
      });
      setProductMedia([]);
    }
  }, [editingProduct, open]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleClose = () => {
    setProductMedia([]);
    onClose();
  };

  // Memoized so ProductMediaUpload (which resets its internal media state
  // via a useEffect keyed on [initialMedia]) doesn't see a "new" array on
  // every render and wipe the in-progress upload preview mid-edit.
  const initialMedia = useMemo(
    () =>
      editingProduct
        ? (editingProduct.image_urls?.map((url, index) => ({
            id: `existing-${index}`,
            url,
            type: 'image' as const,
            alt: `${editingProduct.name} image ${index + 1}`,
            isPrimary: url === editingProduct.primary_image_url || index === 0
          })) || [])
        : [],
    [editingProduct]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      sku: formData.sku,
      category_id: formData.category_id,
      price: parseFloat(formData.price),
      cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
      stock_quantity: parseInt(formData.stock_quantity),
      min_stock_level: parseInt(formData.min_stock_level),
      description: formData.description || null,
      status: 'active' as const,
      weight_kg: null,
      dimensions_cm: null,
      warranty_months: null,
      supplier_info: null,
      image_urls: productMedia.filter(m => m.type === 'image').map(m => m.url),
      primary_image_url: productMedia.find(m => m.isPrimary)?.url || productMedia.find(m => m.type === 'image')?.url || null,
      video_urls: productMedia.filter(m => m.type === 'video').map(m => m.url),
      media_metadata: null,
    };

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({ id: editingProduct.id, updates: payload });
      } else {
        await createProduct.mutateAsync(payload);
      }
      handleClose();
    } catch {
      // Handle error silently — mirrors existing repo convention.
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              {editingProduct ? (
                <Edit className="w-4 h-4 text-orange-600" />
              ) : (
                <Add className="w-4 h-4 text-orange-600" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {editingProduct ? "Update product information" : "Create a new product listing"}
              </p>
            </div>
          </div>
          <Button variant="ghost" onClick={handleClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g., Solar Panel X1-500W"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={formData.sku}
                onChange={(e) => handleInputChange("sku", e.target.value)}
                placeholder="e.g., SP-X1-500W"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category_id">Category</Label>
              <select
                id="category_id"
                value={formData.category_id}
                onChange={(e) => handleInputChange("category_id", e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                required
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (NLe)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">NLe</span>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                  placeholder="0.00"
                  className="pl-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost_price">Cost Price (NLe)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">NLe</span>
                <Input
                  id="cost_price"
                  type="number"
                  step="0.01"
                  value={formData.cost_price}
                  onChange={(e) => handleInputChange("cost_price", e.target.value)}
                  placeholder="0.00"
                  className="pl-8 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock_quantity">Stock Quantity</Label>
              <Input
                id="stock_quantity"
                type="number"
                value={formData.stock_quantity}
                onChange={(e) => handleInputChange("stock_quantity", e.target.value)}
                placeholder="0"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="min_stock_level">Min Stock Level</Label>
              <Input
                id="min_stock_level"
                type="number"
                value={formData.min_stock_level}
                onChange={(e) => handleInputChange("min_stock_level", e.target.value)}
                placeholder="0"
                className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Describe the product features, specifications, and benefits..."
              rows={4}
              className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>

          <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="space-y-2">
              <Label className="text-lg font-medium">Product Media</Label>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Upload images and videos for your product. First image will be the primary image.
              </p>
            </div>

            <ProductMediaUpload
              onMediaChange={setProductMedia}
              initialMedia={initialMedia}
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={handleClose} className="border-gray-200 dark:border-gray-700">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createProduct.isPending || updateProduct.isPending}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {createProduct.isPending || updateProduct.isPending
                ? (editingProduct ? "Updating..." : "Adding...")
                : (editingProduct ? "Update Product" : "Add Product")
              }
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
