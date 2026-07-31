"use client";

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { NavBar } from '@/components/ui/tubelight-navbar';
import { 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Star, 
  Heart, 
  ShoppingCart,
  Package,
  X,
  ArrowRight,
  CheckCircle,
  Eye
} from 'lucide-react';
import { useProducts } from '@/hooks/useQueries';
import { formatCurrency } from '@/lib/currency';
import { Product } from '@/types/database';
import { useRouter } from 'next/navigation';

// Cart item interface
interface CartItem {
  product: Product;
  quantity: number;
}

export default function ShopPage() {
  const { data: products = [], isLoading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy] = useState<string>('name');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCartFeedback, setShowCartFeedback] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  // Cart functions
  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity }];
    });
    
    // Show feedback immediately
    setShowCartFeedback(true);
    
    // Auto-hide after 4 seconds
    setTimeout(() => setShowCartFeedback(false), 4000);
    
    setShowProductModal(false);
    setSelectedProduct(null);
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  // Load cart from localStorage on component mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('shop-cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('shop-cart', JSON.stringify(cart));
    }
  }, [cart]);

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const openProductModal = (product: Product) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return { text: 'Out of Stock', color: 'bg-red-500/20 text-red-400' };
    if (stock <= minStock) return { text: 'Low Stock', color: 'bg-orange-500/20 text-orange-400' };
    return { text: 'In Stock', color: 'bg-green-500/20 text-green-400' };
  };

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'all' || selectedCategory === 'Solar Equipment';
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           product.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      
      return matchesCategory && matchesSearch && matchesPrice;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'price-low': return a.price - b.price;
        case 'price-high': return b.price - a.price;
        case 'name': return a.name.localeCompare(b.name);
        case 'stock': return b.stock_quantity - a.stock_quantity;
        default: return 0;
      }
    });
  }, [products, selectedCategory, searchQuery, priceRange, sortBy]);

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, priceRange, sortBy]);

  const categories = useMemo(() => {
    return ['all', 'Solar Equipment', 'Panels', 'Inverters', 'Batteries', 'Accessories'];
  }, []);

  const router = useRouter();

  if (isLoading) return (
    <div className="min-h-screen bg-black">
      <div className="pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-light text-white mb-4">Loading Products...</h2>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-400 mx-auto"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black">
      <NavBar />
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden bg-black pt-16 sm:pt-20">
        <div className="absolute inset-0 w-full h-full">
          <img
            src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=2000&q=80"
            alt="Solar panels on modern home roof"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/50" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-center text-white">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight text-white leading-tight mb-6 sm:mb-8 tracking-tight drop-shadow-2xl">
            Solar Equipment
            <br />
            <span className="font-light text-orange-400">Shop</span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-16 sm:mb-20 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
            Premium solar panels, inverters, batteries, and accessories for your solar journey.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 justify-center px-4">
            <Button
              size="lg"
              onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-orange-500 text-white hover:bg-orange-600 px-8 sm:px-10 md:px-12 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] transform hover:scale-105"
            >
              Shop Now
              <ArrowRight className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
            <Button
              size="lg"
              onClick={() => router.push('/')}
              className="border-2 border-white/20 text-white hover:bg-white/10 px-8 sm:px-10 md:px-12 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-none backdrop-blur-md transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] shadow-2xl hover:shadow-3xl transform hover:scale-105 bg-transparent"
            >
              <ArrowRight className="mr-2 sm:ml-3 w-4 h-4 sm:w-5 sm:w-5" />
              View Services
            </Button>
          </div>
        </div>
      </section>
      
      {/* Shop Content */}
      <section className="py-16 sm:py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search and Controls */}
          <div className="flex flex-col gap-4 sm:gap-6 mb-8 sm:mb-12">
            {/* Search Bar - Full width on mobile */}
            <div className="w-full relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
              <Input
                placeholder="Search products by name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12 sm:h-14 text-base sm:text-lg placeholder:text-white/50"
              />
            </div>
            
            {/* Controls - Stack vertically on mobile */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              {/* Track Order Button */}
              <Button
                onClick={() => router.push('/shop/track-order')}
                className="border-2 border-white/20 text-white hover:bg-white/10 rounded-none h-12 sm:h-14 px-4 sm:px-8 text-sm sm:text-base bg-transparent"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3" />
                Track Order
              </Button>
              
              {/* Cart Button */}
              <Button
                onClick={() => setShowCart(true)}
                className={`border-2 border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-white rounded-none h-12 sm:h-14 px-4 sm:px-8 relative transition-all duration-300 text-sm sm:text-base bg-transparent ${
                  showCartFeedback ? 'scale-110 shadow-2xl' : ''
                }`}
              >
                <ShoppingCart className={`w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 transition-transform duration-300 ${
                  showCartFeedback ? 'animate-bounce' : ''
                }`} />
                Cart
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-none animate-pulse">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
              
              <Button 
                onClick={() => setShowFilters(!showFilters)}
                className="border-2 border-white/20 text-white hover:bg-white/10 rounded-none h-12 sm:h-14 px-4 sm:px-8 text-sm sm:text-base bg-transparent"
              >
                <Filter className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3" />
                Filters
              </Button>
              
              {/* View Mode Toggle - Smaller on mobile */}
              <div className="flex items-center bg-gray-800 rounded-none border border-gray-700 p-1 h-12 sm:h-14">
                <Button
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className={`h-10 sm:h-12 px-3 sm:px-4 rounded-none text-sm sm:text-base ${
                    viewMode === "grid" 
                      ? "bg-orange-500 text-white" 
                      : "text-white/70 hover:text-white hover:bg-white/10 bg-transparent"
                  }`}
                >
                  <Grid3X3 className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
                <Button
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className={`h-10 sm:h-12 px-3 sm:px-4 rounded-none text-sm sm:text-base ${
                    viewMode === "list" 
                      ? "bg-orange-500 text-white" 
                      : "text-white/70 hover:text-white hover:bg-white/10 bg-transparent"
                  }`}
                >
                  <List className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-gray-800 border border-gray-700 rounded-none p-4 sm:p-8 mb-8 sm:mb-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                <div>
                  <label className="block text-base sm:text-lg font-medium text-white mb-3 sm:mb-4">
                    Price Range
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="bg-gray-700 border-gray-600 text-white rounded-none h-10 sm:h-12 text-sm sm:text-base"
                    />
                    <span className="text-white/50 text-center sm:text-left">-</span>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="bg-gray-700 border-gray-600 text-white rounded-none h-10 sm:h-12 text-sm sm:text-base"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-base sm:text-lg font-medium text-white mb-3 sm:mb-4">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-600 rounded-none bg-gray-700 text-white h-10 sm:h-12 text-sm sm:text-base"
                  >
                    <option value="name">Name A-Z</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="stock">Stock Level</option>
                  </select>
                </div>
                
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setPriceRange([0, 10000]);
                      setSortBy("name");
                    }}
                    className="w-full border-2 border-white/20 text-white hover:bg-white/10 rounded-none h-10 sm:h-12 text-sm sm:text-base bg-transparent"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Category Tabs */}
          <div className="mb-8 sm:mb-12">
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`h-10 sm:h-12 px-3 sm:px-6 rounded-none font-medium text-sm sm:text-base flex-shrink-0 ${
                    selectedCategory === category
                      ? "bg-orange-500 text-white hover:bg-orange-600 border-0"
                      : "border-2 border-white/20 text-white/70 hover:text-white hover:bg-white/10 bg-transparent"
                  }`}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {/* Products Grid/List */}
          <div id="products-section">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {currentProducts.map((product) => {
                const stockStatus = getStockStatus(product.stock_quantity, product.min_stock_level);
                return (
                  <div 
                    key={product.id} 
                    className={`group bg-gray-800 border border-gray-700 rounded-none overflow-hidden hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer ${
                      showCartFeedback && cart.some(item => item.product.id === product.id) ? 'ring-2 ring-orange-400 ring-opacity-50' : ''
                    }`} 
                    onClick={() => openProductModal(product)}
                  >
                    <div className="relative">
                      {/* Product Image */}
                      <div className="w-full h-64 bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center relative overflow-hidden">
                        {product.primary_image_url || (product.image_urls && product.image_urls.length > 0) ? (
                          <img
                            src={product.primary_image_url || product.image_urls![0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 to-blue-400/10"></div>
                            <Package className="w-20 h-20 text-orange-400 relative z-10" />
                            
                            {/* Decorative Elements */}
                            <div className="absolute top-4 left-4 w-2 h-2 bg-orange-400 rounded-full opacity-60"></div>
                            <div className="absolute top-8 right-6 w-3 h-3 bg-blue-400 rounded-full opacity-40"></div>
                            <div className="absolute bottom-6 left-8 w-1.5 h-1.5 bg-orange-400 rounded-full opacity-50"></div>
                          </>
                        )}
                      </div>
                      
                      {/* Favorite Button */}
                      <Button
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(product.id);
                        }}
                        className="absolute top-4 right-4 bg-gray-800/95 hover:bg-gray-700 rounded-none shadow-lg hover:shadow-xl transition-all duration-200 w-12 h-12"
                      >
                        {favorites.includes(product.id) ? (
                          <Heart className="w-6 h-6 text-orange-400 fill-current" />
                        ) : (
                          <Heart className="w-6 h-6 text-white/70" />
                        )}
                      </Button>
                      
                      {/* Stock Status Badge */}
                      <Badge className={`absolute top-4 left-4 ${stockStatus.color} shadow-lg font-medium rounded-none`}>
                        {stockStatus.text}
                      </Badge>
                      
                      {/* Price Tag */}
                      <div className="absolute bottom-4 right-4 bg-gray-800 rounded-none px-4 py-2 shadow-lg border border-gray-600">
                        <span className="text-xl font-bold text-white">
                          {formatCurrency(product.price, 'SLE')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      {/* Product Title */}
                      <h3 className="text-xl font-bold text-white mb-4 group-hover:text-orange-400 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                      
                      {/* Product Info */}
                      <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-white/60">SKU</span>
                          <span className="text-sm font-mono text-white/80">{product.sku}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-white/60">Stock</span>
                          <span className={`text-sm font-medium ${
                            product.stock_quantity === 0 ? 'text-red-400' : 
                            product.stock_quantity <= product.min_stock_level ? 'text-orange-400' : 'text-green-400'
                          }`}>
                            {product.stock_quantity} units
                          </span>
                        </div>
                        
                        {product.description && (
                          <p className="text-sm text-white/60 line-clamp-2">
                            {product.description}
                          </p>
                        )}
                      </div>
                      
                      {/* Rating and Reviews */}
                      <div className="flex items-center gap-2 mb-6">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-orange-400 fill-current" />
                          <span className="text-sm font-medium text-white ml-2">4.8</span>
                        </div>
                        <span className="text-sm text-white/50">(24 reviews)</span>
                      </div>
                      
                      {/* Add to Cart Button */}
                      <Button 
                        className={`w-full border-0 py-4 text-base font-semibold rounded-none shadow-lg hover:shadow-xl transition-all duration-200 ${
                          showCartFeedback && cart.some(item => item.product.id === product.id)
                            ? 'bg-green-500 hover:bg-green-600 text-white'
                            : 'bg-orange-500 hover:bg-orange-600 text-white'
                        }`}
                        disabled={product.stock_quantity === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                      >
                        {showCartFeedback && cart.some(item => item.product.id === product.id) ? (
                          <CheckCircle className="w-5 h-5 mr-3" />
                        ) : (
                          <ShoppingCart className="w-5 h-5 mr-3" />
                        )}
                        {product.stock_quantity === 0 ? 'Out of Stock' : 
                         showCartFeedback && cart.some(item => item.product.id === product.id) ? 'Added!' : 'Add to Cart'
                        }
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {currentProducts.map((product) => {
                const stockStatus = getStockStatus(product.stock_quantity, product.min_stock_level);
                return (
                  <div key={product.id} className="bg-gray-800 border border-gray-700 rounded-none p-4 sm:p-6 md:p-8 hover:shadow-xl transition-all duration-300 cursor-pointer" onClick={() => openProductModal(product)}>
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-6 lg:gap-8">
                      <div className="relative flex-shrink-0">
                        <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-gray-700 to-gray-800 rounded-none flex items-center justify-center relative overflow-hidden">
                          {product.primary_image_url || (product.image_urls && product.image_urls.length > 0) ? (
                            <img
                              src={product.primary_image_url || product.image_urls![0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <>
                              <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 to-blue-400/10"></div>
                              <Package className="w-12 h-12 sm:w-16 sm:h-16 text-orange-400 relative z-10" />
                              
                              {/* Decorative Elements */}
                              <div className="absolute top-2 left-2 sm:top-3 sm:left-3 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-orange-400 rounded-full opacity-60"></div>
                              <div className="absolute top-4 right-3 sm:top-6 sm:right-4 w-2 h-2 sm:w-3 sm:h-3 bg-blue-400 rounded-full opacity-40"></div>
                            </>
                          )}
                        </div>
                        <Badge className={`absolute -top-1 -left-1 sm:-top-2 sm:-left-2 ${stockStatus.color} shadow-lg font-medium rounded-none text-xs sm:text-sm px-2 sm:px-3 py-1`}>
                          {stockStatus.text}
                        </Badge>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 sm:gap-4">
                          <div className="flex-1">
                            <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 sm:mb-4 line-clamp-2">
                              {product.name}
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 mb-3 sm:mb-6">
                              <div>
                                <span className="text-xs sm:text-sm text-white/60">SKU:</span>
                                <span className="text-xs sm:text-sm font-mono text-white/80 ml-2 sm:ml-3">{product.sku}</span>
                              </div>
                              <div>
                                <span className="text-xs sm:text-sm text-white/60">Stock:</span>
                                <span className={`text-xs sm:text-sm font-medium ml-2 sm:ml-3 ${
                                  product.stock_quantity === 0 ? 'text-red-400' : 
                                  product.stock_quantity <= product.min_stock_level ? 'text-orange-400' : 'text-green-400'
                                }`}>
                                  {product.stock_quantity} units
                                </span>
                              </div>
                            </div>
                            
                            {product.description && (
                              <p className="text-white/60 mb-3 sm:mb-6 max-w-2xl text-sm sm:text-base line-clamp-2">
                                {product.description}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-3 sm:gap-4">
                              <div className="flex items-center">
                                <Star className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400 fill-current" />
                                <span className="text-xs sm:text-sm font-medium text-white ml-1 sm:ml-2">4.8</span>
                                <span className="text-xs sm:text-sm text-white/50 ml-1 sm:ml-2">(24 reviews)</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 sm:gap-3 lg:flex-col lg:items-end">
                            <Button
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(product.id);
                              }}
                              className="text-white/50 hover:text-orange-400 w-10 h-10 sm:w-12 sm:h-12 bg-transparent"
                            >
                              {favorites.includes(product.id) ? (
                                <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400 fill-current" />
                              ) : (
                                <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-center lg:text-right flex-shrink-0">
                        <div className="text-2xl sm:text-3xl lg:text-5xl font-bold text-white mb-4 sm:mb-6 lg:mb-8">
                          {formatCurrency(product.price, 'SLE')}
                        </div>
                        <Button 
                          className={`w-full sm:w-auto border-0 py-2 sm:py-3 lg:py-4 px-4 sm:px-6 lg:px-8 text-sm sm:text-base lg:text-lg font-semibold rounded-none shadow-lg hover:shadow-xl transition-all duration-200 ${
                            showCartFeedback && cart.some(item => item.product.id === product.id)
                              ? 'bg-green-500 hover:bg-green-600 text-white'
                              : 'bg-orange-500 hover:bg-orange-600 text-white'
                          }`}
                          disabled={product.stock_quantity === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                        >
                          {showCartFeedback && cart.some(item => item.product.id === product.id) ? (
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 mr-2 sm:mr-3" />
                          ) : (
                            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 mr-2 sm:mr-3" />
                          )}
                          {product.stock_quantity === 0 ? 'Out of Stock' : 
                           showCartFeedback && cart.some(item => item.product.id === product.id) ? 'Added!' : 'Add to Cart'
                          }
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty State */}
          {filteredProducts.length === 0 && (
            <div className="text-center py-20">
              <ShoppingCart className="w-20 h-20 text-white/30 mx-auto mb-6" />
              <h3 className="text-2xl font-light text-white mb-4">No products found</h3>
              <p className="text-white/60 mb-8 text-lg">Try adjusting your search or filter criteria.</p>
              <Button 
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                  setPriceRange([0, 10000]);
                  setSortBy("name");
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-8 py-4 text-lg rounded-none"
              >
                Clear All Filters
              </Button>
            </div>
          )}

          {/* Pagination */}
          {filteredProducts.length > 0 && totalPages > 1 && (
            <div className="mt-8 sm:mt-12 flex items-center justify-center">
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-2">
                <Button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="border-2 border-white/20 text-white hover:bg-white/10 rounded-none px-3 sm:px-4 py-2 text-sm sm:text-base disabled:opacity-50 w-full sm:w-auto bg-transparent"
                >
                  Previous
                </Button>
                
                <div className="flex items-center gap-1">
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
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-none text-sm sm:text-base ${
                            currentPage === pageNum
                              ? "bg-orange-500 text-white border-0"
                              : "border-2 border-white/20 text-white hover:bg-white/10 bg-transparent"
                          }`}
                        >
                          {pageNum}
                        </Button>
                    );
                  })}
                </div>
                
                <Button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="border-2 border-white/20 text-white hover:bg-white/10 rounded-none px-3 sm:px-4 py-2 text-sm sm:text-base disabled:opacity-50 w-full sm:w-auto bg-transparent"
                >
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Results Summary */}
          {filteredProducts.length > 0 && (
            <div className="mt-8 text-center">
              <p className="text-white/60 text-lg">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
                {filteredProducts.length !== products?.length && ` (filtered from ${products?.length || 0} total)`}
              </p>
            </div>
          )}
        </div>
      </div>
      </section>

      {/* Product Detail Modal */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-none shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-8 border-b border-gray-700">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-orange-500/20 rounded-none flex items-center justify-center">
                  <Package className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <h2 className="text-3xl font-light text-white">Product Details</h2>
                  <p className="text-white/60">View complete product information</p>
                </div>
              </div>
              <Button
                onClick={() => setShowProductModal(false)}
                className="p-3 hover:bg-gray-800 rounded-none text-white/70 hover:text-white bg-transparent"
              >
                <X className="w-6 h-6" />
              </Button>
            </div>

            {/* Modal Content */}
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Left Column - Product Image & Basic Info */}
                <div className="space-y-8">
                  {/* Product Image */}
                  <div className="relative">
                    <div className="w-full h-96 bg-gradient-to-br from-gray-700 to-gray-800 rounded-none flex items-center justify-center relative overflow-hidden">
                      {selectedProduct.primary_image_url || (selectedProduct.image_urls && selectedProduct.image_urls.length > 0) ? (
                        <img
                          src={selectedProduct.primary_image_url || selectedProduct.image_urls![0]}
                          alt={selectedProduct.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 to-blue-400/10"></div>
                          <Package className="w-32 h-32 text-orange-400 relative z-10" />
                          
                          {/* Decorative Elements */}
                          <div className="absolute top-6 left-6 w-3 h-3 bg-orange-400 rounded-full opacity-60"></div>
                          <div className="absolute top-12 right-8 w-4 h-4 bg-blue-400 rounded-full opacity-40"></div>
                          <div className="absolute bottom-8 left-10 w-2 h-2 bg-orange-400 rounded-full opacity-50"></div>
                        </>
                      )}
                    </div>
                    
                    {/* Stock Status Badge */}
                    <Badge className={`absolute top-4 left-4 ${getStockStatus(selectedProduct.stock_quantity, selectedProduct.min_stock_level).color} shadow-lg font-medium rounded-none px-3 py-2`}>
                      {getStockStatus(selectedProduct.stock_quantity, selectedProduct.min_stock_level).text}
                    </Badge>
                    
                    {/* Favorite Button */}
                    <Button
                      size="icon"
                      onClick={() => toggleFavorite(selectedProduct.id)}
                      className="absolute top-4 right-4 bg-gray-800/95 hover:bg-gray-700 rounded-none shadow-lg hover:shadow-xl transition-all duration-200 w-12 h-12"
                    >
                      {favorites.includes(selectedProduct.id) ? (
                        <Heart className="w-6 h-6 text-orange-400 fill-current" />
                      ) : (
                        <Heart className="w-6 h-6 text-white/70" />
                      )}
                    </Button>
                  </div>

                  {/* Product Quick Stats */}
                  <div className="bg-gray-800 rounded-none p-6">
                    <h3 className="text-lg font-medium text-white mb-4">Quick Stats</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-white/60">Category</span>
                        <span className="text-white font-medium">Solar Equipment</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-white/60">Availability</span>
                        <Badge className={`${selectedProduct.stock_quantity > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'} rounded-none`}>
                          {selectedProduct.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-white/60">Last Updated</span>
                        <span className="text-white font-medium">
                          {new Date(selectedProduct.updated_at || selectedProduct.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-4">
                    <Button 
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-4 text-lg font-semibold rounded-none shadow-lg hover:shadow-xl transition-all duration-200"
                      disabled={selectedProduct.stock_quantity === 0}
                      onClick={() => addToCart(selectedProduct)}
                    >
                      <ShoppingCart className="w-6 h-6 mr-3" />
                      {selectedProduct.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </Button>
                  </div>
                </div>

                {/* Right Column - Product Details */}
                <div className="space-y-8">
                  {/* Product Title & Price */}
                  <div>
                    <h1 className="text-4xl font-light text-white mb-4">
                      {selectedProduct.name}
                    </h1>
                    <div className="text-5xl font-light text-orange-400 mb-6">
                      {formatCurrency(selectedProduct.price, 'SLE')}
                    </div>
                    
                    {/* Rating */}
                    <div className="flex items-center gap-3 mb-8">
                      <div className="flex items-center">
                        <Star className="w-6 h-6 text-orange-400 fill-current" />
                        <span className="text-xl font-medium text-white ml-2">4.8</span>
                      </div>
                      <span className="text-lg text-white/60">(24 reviews)</span>
                      <span className="text-orange-400 font-medium text-lg">★★★★★</span>
                    </div>
                  </div>

                  {/* Product Information Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-800 rounded-none p-4">
                      <span className="text-white/60">SKU</span>
                      <p className="text-lg font-mono text-white mt-1">{selectedProduct.sku}</p>
                    </div>
                    
                    <div className="bg-gray-800 rounded-none p-4">
                      <span className="text-white/60">Stock</span>
                      <p className="text-lg font-semibold text-white mt-1">{selectedProduct.stock_quantity} units</p>
                    </div>
                    
                    <div className="bg-gray-800 rounded-none p-4">
                      <span className="text-white/60">Min Level</span>
                      <p className="text-lg font-semibold text-white mt-1">{selectedProduct.min_stock_level} units</p>
                    </div>
                    
                    <div className="bg-gray-800 rounded-none p-4">
                      <span className="text-white/60">Status</span>
                      <Badge className={`mt-1 ${getStockStatus(selectedProduct.stock_quantity, selectedProduct.min_stock_level).color} rounded-none`}>
                        {selectedProduct.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Description */}
                  {selectedProduct.description && (
                    <div className="bg-gray-800 rounded-none p-6">
                      <h3 className="text-xl font-medium text-white mb-4">Description</h3>
                      <p className="text-white/60 leading-relaxed text-lg">
                        {selectedProduct.description}
                      </p>
                    </div>
                  )}

                  {/* Product Media Gallery */}
                  {(selectedProduct.image_urls && selectedProduct.image_urls.length > 0) || (selectedProduct.video_urls && selectedProduct.video_urls.length > 0) ? (
                    <div className="bg-gray-800 rounded-none p-6">
                      <h3 className="text-xl font-medium text-white mb-4">Media Gallery</h3>
                      
                      {/* Images */}
                      {selectedProduct.image_urls && selectedProduct.image_urls.length > 0 && (
                        <div className="space-y-4 mb-6">
                          <h4 className="text-lg font-medium text-white/80">Images ({selectedProduct.image_urls.length})</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {selectedProduct.image_urls.map((url, index) => (
                              <div key={index} className="relative group">
                                <img
                                  src={url}
                                  alt={`${selectedProduct.name} image ${index + 1}`}
                                  className="w-full h-32 object-cover rounded-none cursor-pointer hover:opacity-80 transition-opacity"
                                  onClick={() => window.open(url, '_blank')}
                                />
                                {url === selectedProduct.primary_image_url && (
                                  <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                                    Primary
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-none flex items-center justify-center">
                                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Eye className="w-6 h-6 text-white" />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Videos */}
                      {selectedProduct.video_urls && selectedProduct.video_urls.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="text-lg font-medium text-white/80">Videos ({selectedProduct.video_urls.length})</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {selectedProduct.video_urls.map((url, index) => (
                              <div key={index} className="relative">
                                <video
                                  src={url}
                                  controls
                                  className="w-full h-40 object-cover rounded-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-gray-800 rounded-none p-6">
                      <h3 className="text-xl font-medium text-white mb-4">Media Gallery</h3>
                      <p className="text-white/60 text-lg">No media uploaded yet</p>
                    </div>
                  )}

                  {/* Additional Details */}
                  <div className="bg-gray-800 rounded-none p-6">
                    <h3 className="text-xl font-medium text-white mb-4">Product Specifications</h3>
                    
                    <div className="space-y-4">
                      {selectedProduct.weight_kg && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-700">
                          <span className="text-white/60">Weight</span>
                          <span className="text-white font-medium">{selectedProduct.weight_kg} kg</span>
                        </div>
                      )}
                      
                      {selectedProduct.dimensions_cm && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-700">
                          <span className="text-white/60">Dimensions</span>
                          <span className="text-white font-medium">{selectedProduct.dimensions_cm}</span>
                        </div>
                      )}
                      
                      {selectedProduct.warranty_months && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-700">
                          <span className="text-white/60">Warranty</span>
                          <span className="text-white font-medium">{selectedProduct.warranty_months} months</span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between py-3 border-b border-gray-700">
                        <span className="text-white/60">Created</span>
                        <span className="text-white font-medium">
                          {new Date(selectedProduct.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-none shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-2xl font-light text-white">Your Cart</h2>
              <Button onClick={() => setShowCart(false)} className="p-3 hover:bg-gray-800 rounded-none text-white/70 hover:text-white bg-transparent">
                <X className="w-6 h-6" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingCart className="w-20 h-20 text-white/30 mx-auto mb-6" />
                  <h3 className="text-2xl font-light text-white mb-4">Your cart is empty</h3>
                  <p className="text-white/60 mb-8 text-lg">Add some products to make your shopping experience better!</p>
                  <Button onClick={() => setShowCart(false)} className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-8 py-4 text-lg rounded-none">
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between bg-gray-800 rounded-none p-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-medium text-white">{item.product.name}</h3>
                        <p className="text-white/60">Quantity: {item.quantity}</p>
                        <p className="text-white/60">Price: {formatCurrency(item.product.price, 'SLE')}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Button
                          size="icon"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="text-white/50 hover:text-red-400 w-10 h-10 rounded-none bg-transparent"
                        >
                          -
                        </Button>
                        <span className="text-lg font-medium text-white">{item.quantity}</span>
                        <Button
                          size="icon"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          className="text-white/50 hover:text-green-400 w-10 h-10 rounded-none bg-transparent"
                        >
                          +
                        </Button>
                        <Button
                          size="icon"
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-white/50 hover:text-red-400 w-10 h-10 rounded-none bg-transparent"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="text-right text-3xl font-light text-white">
                    Total: {formatCurrency(cartTotal, 'SLE')}
                  </div>
                  <Button 
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-4 text-lg font-semibold rounded-none shadow-lg hover:shadow-xl transition-all duration-200"
                    onClick={() => router.push('/shop/checkout')}
                  >
                    Proceed to Checkout
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cart Feedback Toast */}
      {showCartFeedback && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-2 duration-500">
          <div className="bg-green-500 text-white px-6 py-4 rounded-none shadow-2xl border border-green-400 flex items-center space-x-3 min-w-[320px]">
            <div className="flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white">Added to Cart!</p>
              <p className="text-sm text-green-100">Item has been added to your shopping cart</p>
            </div>
            <Button
              size="icon"
              onClick={() => setShowCartFeedback(false)}
              className="text-white/80 hover:text-white hover:bg-white/10 rounded-none w-8 h-8 flex-shrink-0 bg-transparent"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
