"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { 
  X, 
  Search, 
  Inventory,
  Person,
  ShoppingCart,
  SolarPower,
  TrendingUp,
  Star
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSearch } from "@/hooks/useSearch";
import { SearchResult } from "@/services/searchService";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  // eslint-disable-next-line no-unused-vars
  onResultClick: (_result: SearchResult) => void;
}

export default function SearchModal({ isOpen, onClose, onResultClick }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Search hooks
  const { data: searchResults } = useSearch(debouncedQuery, {});

  // Filter results based on activeFilter
  const filteredResults = useMemo(() => {
    if (!searchResults) return [];
    
    if (activeFilter === "all") {
      return searchResults;
    }
    
    return searchResults.filter(result => result.type === activeFilter);
  }, [searchResults, activeFilter]);

  // Search suggestions
  const suggestions = [
    "John Doe",
    "Solar Panel Installation",
    "Maintenance Request",
    "Order #12345",
    "Battery Backup System"
  ];

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);





  // Get icon for result type
  const getResultIcon = (type: string) => {
    switch (type) {
      case 'product': return <Inventory className="w-5 h-5" />;
      case 'customer': return <Person className="w-5 h-5" />;
      case 'order': return <ShoppingCart className="w-5 h-5" />;
      case 'solar_system': return <SolarPower className="w-5 h-5" />;
      default: return <Search className="w-5 h-5" />;
    }
  };



  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-20">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-5xl w-full max-h-[85vh] overflow-hidden border border-gray-100 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm">
              <Search className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Global Search</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Search across products, customers, orders, and solar systems</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300">⌘</kbd>
              <span>+</span>
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300">K</kbd>
            </div>
            <Button
              variant="ghost"
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Search Input */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search customers, orders, products, tickets..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="block w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Inline Filters */}
          <div className="flex items-center space-x-2 mt-4">
            <button
              onClick={() => setActiveFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeFilter === "all"
                  ? "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveFilter("customers")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeFilter === "customers"
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              Customers
            </button>
            <button
              onClick={() => setActiveFilter("orders")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeFilter === "orders"
                  ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveFilter("products")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeFilter === "products"
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              Products
            </button>
            <button
              onClick={() => setActiveFilter("tickets")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeFilter === "tickets"
                  ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              Tickets
            </button>
          </div>

          {/* Quick Search Tips */}
          {!query && (
            <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-2">
                <span>💡</span>
                <span>Try searching for:</span>
              </div>
              <div className="flex space-x-2">
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">customer name</kbd>
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">order number</kbd>
                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">product SKU</kbd>
              </div>
            </div>
          )}
        </div>

        {/* Content when no query */}
        {!debouncedQuery && (
          <div className="flex-1 overflow-y-auto p-6 max-h-[60vh]">
            <div className="space-y-6">
              {/* Search Suggestions */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                  <Star className="w-5 h-5 mr-2 text-yellow-500" />
                  Popular Searches
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {suggestions?.map((suggestion, index) => (
                    <div
                      key={index}
                      onClick={() => setQuery(suggestion)}
                      className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{suggestion}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Click to search</p>
                      </div>
                    </div>
                  ))}
                  
                  {/* Additional helpful suggestions */}
                  <div
                    onClick={() => setQuery("maintenance")}
                    className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Maintenance</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Find maintenance records</p>
                    </div>
                  </div>
                  
                  <div
                    onClick={() => setQuery("solar system")}
                    className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Solar System</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Find solar installations</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div
                    onClick={() => setQuery("low stock")}
                    className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                  >
                    <div className="text-left">
                      <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center mb-2">
                        <Inventory className="w-4 h-4 text-orange-600" />
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Low Stock Alert</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Find products running low</p>
                    </div>
                  </div>
                  
                  <div
                    onClick={() => setQuery("pending orders")}
                    className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                  >
                    <div className="text-left">
                      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mb-2">
                        <ShoppingCart className="w-4 h-4 text-purple-600" />
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Pending Orders</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">View orders awaiting action</p>
                    </div>
                  </div>

                  <div
                    onClick={() => setQuery("overdue invoices")}
                    className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all"
                  >
                    <div className="text-left">
                      <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center mb-2">
                        <TrendingUp className="w-4 h-4 text-red-600" />
                      </div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Overdue Invoices</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Find unpaid invoices</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Results */}
        {debouncedQuery && (
          <div className="flex-1 overflow-y-auto max-h-[60vh]">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Search Results
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
            
            <div className="px-6 py-4">
              {filteredResults.length > 0 ? (
                <div className="space-y-3">
                  {filteredResults.map((result, index) => (
                    <div
                      key={`${result.type}-${index}`}
                      onClick={() => onResultClick(result)}
                      className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-all duration-200"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center shadow-sm">
                          {getResultIcon(result.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                              {result.title}
                            </h4>
                            <Badge className="text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                              {result.type.toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                            {result.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Relevance: {Math.round(result.relevance * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    No results found
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Try adjusting your search terms or filters
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
