"use client";

import { useState } from "react";
import { 
  Add, 
  Search, 
  FilterList, 
  Visibility,
  Receipt,
  Download,
  Email,
  CheckCircle,
  Schedule,
  Warning,
  X,
  AttachMoney,
  Description
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAllInvoices, useUpdateInvoiceStatus, useConvertQuoteToInvoice, useInvoiceStats } from "@/hooks/useAdvancedFeatures";
import { Invoice, InvoiceLineItem } from "@/types/database";
import LoadingSkeleton from "./LoadingSkeleton";
import { formatCurrency } from "@/lib/currency";

interface InvoicesTabProps {
  onAddInvoice?: () => void;
}

export default function InvoicesTab({ onAddInvoice }: InvoicesTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Database queries
  const { data: invoices, isLoading } = useAllInvoices();
  const { data: stats } = useInvoiceStats();
  const updateInvoiceStatus = useUpdateInvoiceStatus();
  const convertQuoteToInvoice = useConvertQuoteToInvoice();

  // Show loading state
  if (isLoading) return <LoadingSkeleton type="table" rows={5} />;
  
  // Show error state
  // if (error) return <div className="text-red-600">Error loading invoices: {error.message}</div>;

  // Handle case when invoices are undefined
  if (!invoices) return <div>No invoices available</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'cancelled': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Schedule className="w-4 h-4" />;
      case 'overdue': return <Warning className="w-4 h-4" />;
      case 'cancelled': return <X className="w-4 h-4" />;
      default: return <Schedule className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid': return 'Paid';
      case 'pending': return 'Pending';
      case 'overdue': return 'Overdue';
      case 'cancelled': return 'Cancelled';
      default: return 'Unknown';
    }
  };

  const isQuote = (invoice: Invoice) => {
    return invoice.invoice_number.startsWith('QTE-');
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (invoice as any).customers?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (invoice as any).customers?.last_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || invoice.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowViewModal(true);
  };

  const handleStatusChange = async (invoiceId: string, newStatus: string) => {
    try {
      await updateInvoiceStatus.mutateAsync({
        invoiceId,
        status: newStatus as any,
        paymentMethod: newStatus === 'paid' ? 'credit_card' : undefined
      });
    } catch {
      // console.error('Failed to update invoice status:', error);
    }
  };



  const handleConvertQuoteToInvoice = async (quoteId: string) => {
    try {
      await convertQuoteToInvoice.mutateAsync(quoteId);
    } catch {
      // console.error('Failed to convert quote to invoice:', error);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Invoices & Quotes</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage billing and financial documents</p>
          </div>
          <div className="flex items-center space-x-3">

            {onAddInvoice && (
              <Button onClick={onAddInvoice} className="bg-orange-600 hover:bg-orange-700 text-white">
                <Add className="w-4 h-4 mr-2" />
                Add Invoice
              </Button>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Invoices</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{stats.totalInvoices}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Paid Amount</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(stats.paidAmount, 'SLE')}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                  <Schedule className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Pending Amount</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(stats.pendingAmount, 'SLE')}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <Warning className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Overdue Amount</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(stats.overdueAmount, 'SLE')}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <AttachMoney className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Amount</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {formatCurrency(stats.totalAmount, 'SLE')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search invoices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button variant="outline" className="border-gray-200 dark:border-gray-700">
            <FilterList className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Invoices Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Document
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Due Date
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
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                          {isQuote(invoice) ? (
                            <Description className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Receipt className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {invoice.invoice_number}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {isQuote(invoice) ? 'Quote' : 'Invoice'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {(invoice as any).customers?.first_name} {(invoice as any).customers?.last_name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {formatCurrency(invoice.total_amount, 'SLE')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 dark:text-gray-100">
                        {new Date(invoice.due_date).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={`text-xs ${getStatusColor(invoice.status)}`}>
                        {getStatusIcon(invoice.status)}
                        <span className="ml-1">{getStatusText(invoice.status)}</span>
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => handleViewInvoice(invoice)}
                        >
                          <Visibility className="w-4 h-4" />
                        </Button>
                        
                        {isQuote(invoice) && invoice.status === 'pending' && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                            onClick={() => handleConvertQuoteToInvoice(invoice.id)}
                            title="Convert to Invoice"
                          >
                            <Receipt className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {invoice.status === 'pending' && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                            onClick={() => handleStatusChange(invoice.id, 'paid')}
                            title="Mark as Paid"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                        )}
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          title="Send Email"
                        >
                          <Email className="w-4 h-4" />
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
        {filteredInvoices.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No invoices found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Try adjusting your search or filter criteria.</p>

          </div>
        )}
      </div>



      {/* View Invoice Modal */}
      {showViewModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  {isQuote(selectedInvoice) ? (
                    <Description className="w-4 h-4 text-blue-600" />
                  ) : (
                    <Receipt className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    {isQuote(selectedInvoice) ? 'Quote Details' : 'Invoice Details'}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedInvoice.invoice_number}
                  </p>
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
              {/* Invoice Header */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">Customer Information</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Name:</span> {(selectedInvoice as any).customers?.first_name} {(selectedInvoice as any).customers?.last_name}</p>
                    <p><span className="font-medium">Email:</span> {(selectedInvoice as any).customers?.email}</p>
                    <p><span className="font-medium">Address:</span> {(selectedInvoice as any).customers?.address}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">Document Information</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Number:</span> {selectedInvoice.invoice_number}</p>
                    <p><span className="font-medium">Date:</span> {new Date(selectedInvoice.invoice_date).toLocaleDateString()}</p>
                    <p><span className="font-medium">Due Date:</span> {new Date(selectedInvoice.due_date).toLocaleDateString()}</p>
                    <p><span className="font-medium">Status:</span> 
                      <Badge className={`ml-2 ${getStatusColor(selectedInvoice.status)}`}>
                        {getStatusText(selectedInvoice.status)}
                      </Badge>
                    </p>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              {(selectedInvoice as any).invoice_line_items && (selectedInvoice as any).invoice_line_items.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">Line Items</h3>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-100 dark:bg-gray-600/50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Description</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Qty</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Unit Price</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                        {(selectedInvoice as any).invoice_line_items.map((item: InvoiceLineItem) => (
                          <tr key={item.id}>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{item.description}</td>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{item.quantity}</td>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{formatCurrency(item.unit_price, 'SLE')}</td>
                            <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(item.total_price, 'SLE')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Subtotal:</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(selectedInvoice.subtotal, 'SLE')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Tax:</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(selectedInvoice.tax_amount, 'SLE')}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Total:</span>
                      <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(selectedInvoice.total_amount, 'SLE')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  variant="outline"
                  onClick={() => setShowViewModal(false)}
                  className="border-gray-200 dark:border-gray-700"
                >
                  Close
                </Button>
                <Button variant="outline" className="border-gray-200 dark:border-gray-700">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" className="border-gray-200 dark:border-gray-700">
                  <Email className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
                {isQuote(selectedInvoice) && selectedInvoice.status === 'pending' && (
                  <Button 
                    onClick={() => handleConvertQuoteToInvoice(selectedInvoice.id)}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    <Receipt className="w-4 h-4 mr-2" />
                    Convert to Invoice
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
