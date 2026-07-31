"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Delete, 
  Inventory, 
  TrendingUp, 
  AttachMoney,
  BarChart,
  Settings,
  GetApp,
  Share,
  Warning
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProduct, useDeleteProduct } from "@/hooks/useQueries";
import LoadingSkeleton from "@/components/dashboard/LoadingSkeleton";
import { formatCurrency } from "@/lib/currency";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Data queries
  const { data: product, isLoading, error } = useProduct(productId);
  const deleteProduct = useDeleteProduct();

  // Show loading state
  if (isLoading) return <LoadingSkeleton type="cards" rows={5} />;
  
  // Show error state
  if (error) return <div className="text-red-600">Error loading product: {error.message}</div>;
  
  // Handle case when product is undefined
  if (!product) return <div>Product not found</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      case 'discontinued': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStockStatus = (quantity: number, minLevel: number) => {
    if (quantity === 0) return { status: 'out', color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400', text: 'Out of Stock' };
    if (quantity <= minLevel) return { status: 'low', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400', text: 'Low Stock' };
    return { status: 'good', color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400', text: 'In Stock' };
  };

  const stockStatus = getStockStatus(product.stock_quantity, product.min_stock_level);

  const handleDelete = async () => {
    try {
      await deleteProduct.mutateAsync(productId);
      router.push('/dashboard/products');
    } catch {
      // console.error('Failed to delete product:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{product.name}</h1>
                <p className="text-gray-600 dark:text-gray-400">Product Details & Analytics</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button variant="outline" className="border-gray-200 dark:border-gray-700">
                <GetApp className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" className="border-gray-200 dark:border-gray-700">
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>

            </div>
          </div>

          {/* Product Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Inventory className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{product.stock_quantity}</p>
                  <Badge className={stockStatus.color}>{stockStatus.text}</Badge>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Current Stock</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <AttachMoney className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(product.price, 'SLE')}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">per unit</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Price</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">0</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">orders placed</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Total Orders</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <Badge className={getStatusColor(product.status)}>
                    {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                  </Badge>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">product status</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Status</p>
            </div>
          </div>

          {/* Product Details & Stock Movements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Product Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
                  <Inventory className="w-5 h-5" />
                  <span>Product Information</span>
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">SKU</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{product.sku}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">Uncategorized</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Stock Quantity</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{product.stock_quantity} units</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Min Stock Level</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">{product.min_stock_level} units</p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Description</label>
                  <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                    {product.description || 'No description available'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Created</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                      {new Date(product.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Last Updated</label>
                    <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                      {new Date(product.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Stock Movements */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
                  <BarChart className="w-5 h-5" />
                  <span>Recent Stock Movements</span>
                </h3>
              </div>
              <div className="p-6">
                <div className="text-center py-8">
                  <Inventory className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No stock movements yet</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Recent Orders</span>
              </h3>
            </div>
            <div className="p-6">
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No orders for this product yet</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <Warning className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Delete Product</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Remove product from system</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-gray-900 dark:text-gray-100 mb-2">
                  Are you sure you want to delete <strong>{product.name}</strong>?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone. The product will be permanently removed from your system.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteModal(false)}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleDelete}
                  disabled={deleteProduct.isPending}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Delete className="w-4 h-4 mr-2" />
                  {deleteProduct.isPending ? 'Deleting...' : 'Delete Product'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
