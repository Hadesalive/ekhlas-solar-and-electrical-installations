import { useState } from "react";
import { 
  Add, 
  Search, 
  FilterList, 
  Edit, 
  Delete, 
  Visibility,
  ShoppingCart,
  X,
  Category,
  ChevronLeft,
  ChevronRight
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useProducts, useDeleteProduct, useProductCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from "@/hooks/useQueries";
import { Product as DatabaseProduct } from "@/types/database";
import LoadingSkeleton from "./LoadingSkeleton";
import { formatCurrency } from "@/lib/currency";

// Using DatabaseProduct interface from types/database.ts

interface ProductsTabProps {
  onAddProduct: () => void;
  // eslint-disable-next-line no-unused-vars
  onEditProduct?: (_product: DatabaseProduct) => void;
}

export default function ProductsTab({ onAddProduct, onEditProduct }: ProductsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<DatabaseProduct | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);


  // Currency is fixed to Sierra Leone Leone (SLE) for this deployment
  const userCurrency = 'SLE';

  // Database queries
  const { data: products, isLoading } = useProducts();
  const { data: categories } = useProductCategories();
  const deleteProduct = useDeleteProduct();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  // Category form state
  const [newCategoryForm, setNewCategoryForm] = useState({
    name: '',
    description: ''
  });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // Show loading state
  if (isLoading) return <LoadingSkeleton type="table" rows={5} />;
  


  // Handle case when products or categories are undefined
  if (!products || !categories) return <div>No data available</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      case 'out_of_stock': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'inactive': return 'Inactive';
      case 'out_of_stock': return 'Out of Stock';
      default: return 'Unknown';
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || product.category_id === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to first page when filters change
  const handleFilterChange = (newCategory: string) => {
    setFilterCategory(newCategory);
    setCurrentPage(1);
  };

  const handleViewProduct = (product: DatabaseProduct) => {
    setSelectedProduct(product);
    setShowViewModal(true);
  };

  const handleEditProduct = (product: DatabaseProduct) => {
    if (onEditProduct) {
      onEditProduct(product);
    }
  };

  const handleDeleteProduct = (product: DatabaseProduct) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };



  const handleDeleteConfirm = async () => {
    if (!selectedProduct) return;
    
    try {
      await deleteProduct.mutateAsync(selectedProduct.id);
      setShowDeleteModal(false);
    } catch {
      // console.error('Failed to delete product:', error);
    }
  };



  const handleCategoryInputChange = (field: string, value: string) => {
    setNewCategoryForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddCategory = async () => {
    if (!newCategoryForm.name.trim()) return;

    try {
      if (editingCategoryId) {
        await updateCategory.mutateAsync({
          id: editingCategoryId,
          updates: {
            name: newCategoryForm.name.trim(),
            description: newCategoryForm.description.trim() || null,
          }
        });
        setEditingCategoryId(null);
      } else {
        await createCategory.mutateAsync({
          name: newCategoryForm.name.trim(),
          description: newCategoryForm.description.trim() || null,
          parent_id: null
        });
      }

      setNewCategoryForm({ name: '', description: '' });
    } catch {
      // console.error('Failed to save category:', error);
    }
  };

  const handleStartEditCategory = (category: { id: string; name: string; description: string | null }) => {
    setEditingCategoryId(category.id);
    setNewCategoryForm({ name: category.name, description: category.description || '' });
  };

  const handleCancelEditCategory = () => {
    setEditingCategoryId(null);
    setNewCategoryForm({ name: '', description: '' });
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category? This will affect all products in this category.')) {
      return;
    }
    
    try {
      await deleteCategory.mutateAsync(categoryId);
    } catch {
      // console.error('Failed to delete category:', error);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Products</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your product inventory</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => setShowCategoryModal(true)}
              variant="outline" 
              className="border-gray-200 dark:border-gray-700"
            >
              <Category className="w-4 h-4 mr-2" />
              Manage Categories
            </Button>
            <Button onClick={onAddProduct} className="bg-orange-600 hover:bg-orange-700 text-white">
              <Add className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={filterCategory}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="flex-1 sm:flex-none px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Button variant="outline" className="border-gray-200 dark:border-gray-700 flex-shrink-0">
              <FilterList className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {currentProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
                          {product.primary_image_url || (product.image_urls && product.image_urls.length > 0) ? (
                            <img
                              src={product.primary_image_url || product.image_urls![0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                              <ShoppingCart className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{product.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{product.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {categories.find(cat => cat.id === product.category_id)?.name || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {formatCurrency(product.price, userCurrency)}
                </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 dark:text-gray-100">{product.stock_quantity}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={`text-xs ${getStatusColor(product.status)}`}>
                        {getStatusText(product.status)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => handleViewProduct(product)}
                        >
                          <Visibility className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => handleEditProduct(product)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteProduct(product)}
                        >
                          <Delete className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No products found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search or filter criteria.</p>
            <Button onClick={onAddProduct} className="bg-orange-600 hover:bg-orange-700 text-white">
              <Add className="w-4 h-4 mr-2" />
              Add Your First Product
            </Button>
          </div>
        )}

        {/* Pagination */}
        {filteredProducts.length > 0 && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="border-gray-200 dark:border-gray-700"
                size="sm"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      onClick={() => setCurrentPage(pageNum)}
                      size="sm"
                      className={currentPage === pageNum ? "bg-orange-600 hover:bg-orange-700" : ""}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="border-gray-200 dark:border-gray-700"
                size="sm"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* View Product Modal */}
      {showViewModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Visibility className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Product Details</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">View product information</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowViewModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Product Name</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedProduct.name}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                  {categories.find(cat => cat.id === selectedProduct.category_id)?.name || 'Unknown'}
                </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Price</Label>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {formatCurrency(selectedProduct.price, userCurrency)}
                </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Stock</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedProduct.stock_quantity} units</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</Label>
                  <Badge className={`text-xs ${getStatusColor(selectedProduct.status)}`}>
                    {getStatusText(selectedProduct.status)}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Product ID</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedProduct.id}</p>
                </div>
              </div>
              
              {selectedProduct.description && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Description</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedProduct.description}</p>
                </div>
              )}

              {/* Product Media */}
              {(selectedProduct.image_urls && selectedProduct.image_urls.length > 0) || (selectedProduct.video_urls && selectedProduct.video_urls.length > 0) ? (
                <div className="space-y-4">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Media</Label>
                  
                  {/* Images */}
                  {selectedProduct.image_urls && selectedProduct.image_urls.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Images ({selectedProduct.image_urls.length})</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {selectedProduct.image_urls.map((url, index) => (
                          <div key={index} className="relative">
                            <img
                              src={url}
                              alt={`${selectedProduct.name} image ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg"
                            />
                            {url === selectedProduct.primary_image_url && (
                              <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                                Primary
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Videos */}
                  {selectedProduct.video_urls && selectedProduct.video_urls.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">Videos ({selectedProduct.video_urls.length})</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selectedProduct.video_urls.map((url, index) => (
                          <div key={index} className="relative">
                            <video
                              src={url}
                              controls
                              className="w-full h-32 object-cover rounded-lg"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Media</Label>
                  <p className="text-sm text-gray-500 dark:text-gray-400">No media uploaded yet</p>
                </div>
              )}

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="outline"
                  onClick={() => setShowViewModal(false)}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    setShowViewModal(false);
                    handleEditProduct(selectedProduct);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Product
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <Delete className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Delete Product</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Remove product from inventory</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowDeleteModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-gray-900 dark:text-gray-100 mb-2">
                  Are you sure you want to delete <strong>{selectedProduct.name}</strong>?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone. The product will be permanently removed from your inventory.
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
                  onClick={handleDeleteConfirm}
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

      {/* Category Management Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Category className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Manage Categories</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Add, edit, and organize product categories</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => {
                  setShowCategoryModal(false);
                  handleCancelEditCategory();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 space-y-6">
              {/* Add New Category Form */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  {editingCategoryId ? 'Edit Category' : 'Add New Category'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="newCategoryName">Category Name</Label>
                    <Input
                      id="newCategoryName"
                      placeholder="e.g., Solar Panels"
                      value={newCategoryForm.name}
                      onChange={(e) => handleCategoryInputChange("name", e.target.value)}
                      className="mt-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    />
                  </div>
                  <div>
                    <Label htmlFor="newCategoryDescription">Description</Label>
                    <Input
                      id="newCategoryDescription"
                      placeholder="Brief description of the category"
                      value={newCategoryForm.description}
                      onChange={(e) => handleCategoryInputChange("description", e.target.value)}
                      className="mt-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Button
                    onClick={handleAddCategory}
                    disabled={!newCategoryForm.name.trim() || createCategory.isPending || updateCategory.isPending}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {editingCategoryId ? (
                      <Edit className="w-4 h-4 mr-2" />
                    ) : (
                      <Add className="w-4 h-4 mr-2" />
                    )}
                    {editingCategoryId
                      ? (updateCategory.isPending ? 'Saving...' : 'Save Changes')
                      : (createCategory.isPending ? 'Adding...' : 'Add Category')}
                  </Button>
                  {editingCategoryId && (
                    <Button
                      variant="ghost"
                      onClick={handleCancelEditCategory}
                      className="text-gray-600 dark:text-gray-300"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>

              {/* Categories List */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Existing Categories</h3>
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Category Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Products Count
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {categories.map((category) => (
                          <tr key={category.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                            <td className="px-6 py-4">
                              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {category.name}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {category.description || 'No description'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {products.filter(p => p.category_id === category.id).length} products
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => handleStartEditCategory(category)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                  onClick={() => handleDeleteCategory(category.id)}
                                  disabled={deleteCategory.isPending}
                                >
                                  <Delete className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
