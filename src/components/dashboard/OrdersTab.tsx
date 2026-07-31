import { useState } from "react";
import { 
  Search, 
  FilterList, 
  Edit, 
  Delete, 
  Visibility,
  Schedule,
  TrendingUp,
  LocalShipping,
  CheckCircle,
  Cancel,
  Receipt,
  X,
  Description,
  ChevronLeft,
  ChevronRight
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useOrders, useUpdateOrder, useDeleteOrder } from "@/hooks/useQueries";
import { useGenerateInvoiceFromOrder, useGenerateQuoteFromOrder } from "@/hooks/useAdvancedFeatures";
import { DatabaseOrder } from "@/types/database";
import LoadingSkeleton from "./LoadingSkeleton";
import { formatCurrency } from "@/lib/currency";

interface OrdersTabProps {
  onAddOrder?: () => void;
}

export default function OrdersTab({ onAddOrder }: OrdersTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DatabaseOrder | null>(null);
  const [generateType, setGenerateType] = useState<"invoice" | "quote">("invoice");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Database queries
  const { data: orders, isLoading } = useOrders();
  const updateOrder = useUpdateOrder();
  const deleteOrder = useDeleteOrder();
  const generateInvoiceFromOrder = useGenerateInvoiceFromOrder();
  const generateQuoteFromOrder = useGenerateQuoteFromOrder();

  // Show loading state
  if (isLoading) return <LoadingSkeleton type="table" rows={5} />;
  
  // Handle case when orders are undefined
  if (!orders) return <div>No orders available</div>;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Schedule className="w-4 h-4 text-yellow-500" />;
      case 'processing': return <TrendingUp className="w-4 h-4 text-blue-500" />;
      case 'shipped': return <LocalShipping className="w-4 h-4 text-purple-500" />;
      case 'delivered': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'cancelled': return <Cancel className="w-4 h-4 text-red-500" />;
      default: return <Schedule className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'processing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'shipped': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'processing': return 'Processing';
      case 'shipped': return 'Shipped';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return 'Unknown';
    }
  };

  const filteredOrders = orders.filter(order => {
    const customerName = `${order.customers?.first_name || ''} ${order.customers?.last_name || ''}`.toLowerCase();
    const matchesSearch = customerName.includes(searchQuery.toLowerCase()) ||
                         order.order_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  // Reset to first page when filters change
  const handleFilterChange = (newStatus: string) => {
    setFilterStatus(newStatus);
    setCurrentPage(1);
  };

  const statuses = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];

  const handleViewOrder = (order: DatabaseOrder) => {
    setSelectedOrder(order);
    setShowViewModal(true);
  };

  const handleEditOrder = (order: DatabaseOrder) => {
    setSelectedOrder(order);
    setShowEditModal(true);
  };

  const handleDeleteOrder = (order: DatabaseOrder) => {
    setSelectedOrder(order);
    setShowDeleteModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    
    try {
      // Get form data from the edit modal
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      const status = formData.get('editStatus') as string;
      
      await updateOrder.mutateAsync({
        id: selectedOrder.id,
        updates: {
          status: status as any,
        }
      });
      
      setShowEditModal(false);
    } catch {
      // Handle error silently
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedOrder) return;
    
    try {
      await deleteOrder.mutateAsync(selectedOrder.id);
      setShowDeleteModal(false);
    } catch {
      // Handle error silently
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Orders</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage customer orders and shipments</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              onClick={() => setShowGenerateModal(true)} 
              variant="outline" 
              className="border-gray-200 dark:border-gray-700"
            >
              <Receipt className="w-4 h-4 mr-2" />
              Generate Invoice
            </Button>
            <Button variant="outline" className="border-gray-200 dark:border-gray-700">
              Export
            </Button>
            {onAddOrder && (
              <Button onClick={onAddOrder} className="bg-orange-600 hover:bg-orange-700 text-white">
                New Order
              </Button>
            )}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "all" ? "All Statuses" : getStatusText(status)}
              </option>
            ))}
          </select>
          <Button variant="outline" className="border-gray-200 dark:border-gray-700">
            <FilterList className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Orders Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Products
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Total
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
                {currentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{order.order_number}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {order.customers?.first_name} {order.customers?.last_name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        {order.order_items && order.order_items.length > 0 ? (
                          order.order_items.map((item, index) => (
                            <p key={index} className="text-sm text-gray-900 dark:text-gray-100">
                              {item.service_name || `Product ${index + 1}`} (x{item.quantity})
                            </p>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400">No items</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">${order.total_amount}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(order.status)}
                        <Badge className={`text-xs ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => handleViewOrder(order)}
                        >
                          <Visibility className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => handleEditOrder(order)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteOrder(order)}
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
        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No orders found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search or filter criteria.</p>
          </div>
        )}

        {/* Pagination */}
        {filteredOrders.length > 0 && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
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

      {/* View Order Modal */}
      {showViewModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Visibility className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Order Details</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">View order information</p>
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
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Order Number</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedOrder.order_number}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Order Date</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {new Date(selectedOrder.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {selectedOrder.customers?.first_name} {selectedOrder.customers?.last_name}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Amount</Label>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">${selectedOrder.total_amount}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</Label>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(selectedOrder.status)}
                    <Badge className={`text-xs ${getStatusColor(selectedOrder.status)}`}>
                      {getStatusText(selectedOrder.status)}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Payment Status</Label>
                  <p className="text-sm text-gray-900 dark:text-gray-100">{selectedOrder.payment_status}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Order Items</Label>
                <div className="space-y-2">
                  {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                    selectedOrder.order_items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          <span className="text-sm text-gray-900 dark:text-gray-100">
                            {item.service_name || `Product ${index + 1}`}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Qty: {item.quantity} | ${item.total_price}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">No items found</p>
                  )}
                </div>
              </div>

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
                    handleEditOrder(selectedOrder);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Order
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {showEditModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                  <Edit className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Edit Order</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Update order information</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowEditModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editCustomer">Customer</Label>
                  <Input
                    id="editCustomer"
                    value={`${selectedOrder.customers?.first_name || ''} ${selectedOrder.customers?.last_name || ''}`}
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                    readOnly
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="editStatus">Status</Label>
                  <select
                    id="editStatus"
                    name="editStatus"
                    defaultValue={selectedOrder.status}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Order Items</Label>
                <div className="space-y-2">
                  {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                    selectedOrder.order_items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          <span className="text-sm text-gray-900 dark:text-gray-100">
                            {item.service_name || `Product ${index + 1}`}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Qty: {item.quantity} | ${item.total_price}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">No items found</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={updateOrder.isPending}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {updateOrder.isPending ? 'Updating...' : 'Update Order'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <Delete className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Delete Order</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Remove order from system</p>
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
                  Are you sure you want to delete <strong>{selectedOrder.order_number}</strong>?
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone. The order will be permanently removed from your system.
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
                  disabled={deleteOrder.isPending}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Delete className="w-4 h-4 mr-2" />
                  {deleteOrder.isPending ? 'Deleting...' : 'Delete Order'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate Invoice/Quote Modal */}
      {showGenerateModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Generate Document</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Create invoice or quote from order</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowGenerateModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Order Information</Label>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {selectedOrder.order_number}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Customer: {selectedOrder.customers?.first_name} {selectedOrder.customers?.last_name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Total: {formatCurrency(selectedOrder.total_amount, 'SLE')}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Document Type</Label>
                <div className="flex space-x-2">
                  <Button
                    variant={generateType === "invoice" ? "default" : "outline"}
                    onClick={() => setGenerateType("invoice")}
                    className={generateType === "invoice" ? "bg-orange-600 hover:bg-orange-700" : ""}
                  >
                    <Receipt className="w-4 h-4 mr-2" />
                    Invoice
                  </Button>
                  <Button
                    variant={generateType === "quote" ? "default" : "outline"}
                    onClick={() => setGenerateType("quote")}
                    className={generateType === "quote" ? "bg-orange-600 hover:bg-orange-700" : ""}
                  >
                    <Description className="w-4 h-4 mr-2" />  
                    Quote
                  </Button> 
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowGenerateModal(false)}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={async () => {
                    try {
                      if (generateType === "invoice") {
                        await generateInvoiceFromOrder.mutateAsync(selectedOrder.id);
                      } else {
                        await generateQuoteFromOrder.mutateAsync(selectedOrder.id);
                      }
                      setShowGenerateModal(false);
                    } catch {
                      // Handle error silently
                    }
                  }}
                  disabled={generateType === "invoice" ? generateInvoiceFromOrder.isPending : generateQuoteFromOrder.isPending}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {generateType === "invoice" ? 
                    (generateInvoiceFromOrder.isPending ? 'Generating...' : 'Generate Invoice') :
                    (generateQuoteFromOrder.isPending ? 'Generating...' : 'Generate Quote')
                  }
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
