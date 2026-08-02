"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  Calendar, 
  MapPin, 
  Star,
  Grid3X3,
  List,
  Search
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { NavBar } from '@/components/ui/tubelight-navbar';
import { useRouter } from 'next/navigation';
import { usePortfolioProjects, usePortfolioSearch } from '@/hooks/usePortfolio';

const categories = ['All', 'Residential', 'Commercial', 'Off-Grid', 'Water Pumping', 'Hybrid', 'Street Lighting'];

export default function PortfolioPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch data from database
  const { data: portfolioItems = [], isLoading: projectsLoading } = usePortfolioProjects();
  const { data: searchResults, isLoading: searchLoading } = usePortfolioSearch(searchQuery);

  // Determine which data to use based on search
  const displayItems = searchQuery.trim() ? (searchResults || []) : portfolioItems;
  const isLoading = projectsLoading || searchLoading;

  const filteredPortfolio = displayItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesCategory;
  });

  return (
    <div className="min-h-screen bg-black">
      <NavBar />
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden bg-black pt-16 sm:pt-20">
        <div className="absolute inset-0 w-full h-full">
          <img
            src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=2000&q=80"
            alt="Solar installation portfolio"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/50" />
        </div>

        <div className="relative z-10 max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-6 text-center text-white">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl font-extralight text-white leading-tight mb-6 sm:mb-8 tracking-tight drop-shadow-2xl">
            Our Solar
            <br />
            <span className="font-light text-orange-400">Portfolio</span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-16 sm:mb-20 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
            Discover our completed solar projects across Sierra Leone. From residential installations to large-scale commercial systems.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 justify-center px-4">
            <Button
              size="lg"
              onClick={() => document.getElementById('portfolio-grid')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-orange-500 text-white hover:bg-orange-600 px-8 sm:px-10 md:px-12 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] transform hover:scale-105"
            >
              View Projects
              <ArrowRight className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
            <Button
              size="lg"
              onClick={() => router.push('/shop')}
              className="border-2 border-white/20 text-white hover:bg-white/10 px-8 sm:px-10 md:px-12 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-none backdrop-blur-md transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] shadow-2xl hover:shadow-3xl transform hover:scale-105 bg-transparent"
            >
              <ArrowRight className="mr-2 sm:ml-3 w-4 h-4 sm:w-5 sm:w-5" />
              Shop Equipment
            </Button>
          </div>
        </div>
      </section>

      {/* Portfolio Content */}
      <section className="py-16 sm:py-20 bg-gray-900">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search and Controls */}
          <div className="flex flex-col gap-4 sm:gap-6 mb-8 sm:mb-12">
            {/* Search Bar - Full width on mobile */}
            <div className="w-full relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
              <Input
                placeholder="Search projects by title, description, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 bg-gray-800 border-gray-700 text-white focus:border-orange-500 focus:ring-orange-500 rounded-none h-12 sm:h-14 text-base sm:text-lg placeholder:text-white/50"
              />
            </div>
            
            {/* Controls - Stack vertically on mobile */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              {/* Category Filter */}
              <div className="w-full sm:w-auto">
                <div className="flex items-center bg-gray-800 rounded-none border border-gray-700 p-1 h-12 sm:h-14 overflow-x-auto">
                  {categories.map((category) => (
                    <Button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-2 sm:px-4 py-2 rounded-none text-xs sm:text-sm font-medium transition-all duration-200 h-10 sm:h-12 flex-shrink-0 ${
                        selectedCategory === category
                          ? "bg-orange-500 text-white shadow-lg"
                          : "text-white/60 hover:text-white hover:bg-gray-700 bg-transparent"
                      }`}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-800 rounded-none border border-gray-700 p-1 h-12 sm:h-14">
                <Button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-none h-10 sm:h-12 ${
                    viewMode === "grid"
                      ? "bg-orange-500 text-white"
                      : "text-white/60 hover:text-white hover:bg-gray-700 bg-transparent"
                  }`}
                >
                  <Grid3X3 className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
                <Button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-none h-10 sm:h-12 ${
                    viewMode === "list"
                      ? "bg-orange-500 text-white"
                      : "text-white/60 hover:text-white hover:bg-gray-700 bg-transparent"
                  }`}
                >
                  <List className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-6"></div>
              <h3 className="text-2xl font-light text-white mb-4">Loading Projects...</h3>
            </div>
          )}

          {/* Portfolio Grid/List */}
          {!isLoading && (
            <>
              {viewMode === "grid" ? (
                <div id="portfolio-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredPortfolio.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="group bg-gray-800 border border-gray-700 rounded-none overflow-hidden hover:shadow-xl transition-all duration-300"
                    >
                      <div className="relative">
                        <img
                          src={item.main_image_url}
                          alt={item.title}
                          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        
                        {/* Category Badge */}
                        <Badge className="absolute top-4 left-4 bg-orange-500/90 text-white px-3 py-1 rounded-none shadow-lg">
                          {item.category}
                        </Badge>
                        
                        {/* Rating */}
                        <div className="absolute top-4 right-4 bg-gray-800/95 rounded-none px-3 py-1 flex items-center gap-1">
                          <Star className="w-4 h-4 text-orange-400 fill-current" />
                          <span className="text-white text-sm font-medium">{item.rating}</span>
                          <span className="text-white/60 text-xs">({item.review_count})</span>
                        </div>
                      </div>
                      
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors">
                          {item.title}
                        </h3>
                        
                        <p className="text-white/60 mb-4 text-sm leading-relaxed line-clamp-3">
                          {item.description}
                        </p>
                        
                        <div className="flex items-center gap-4 mb-4 text-sm text-white/60">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {item.location}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(item.completion_date).toLocaleDateString()}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="bg-gray-700 rounded-none p-3">
                            <p className="text-white/60 text-xs">Capacity</p>
                            <p className="text-white font-medium">{item.system_size_kw} kW</p>
                          </div>
                          <div className="bg-gray-700 rounded-none p-3">
                            <p className="text-white/60 text-xs">Savings</p>
                            <p className="text-white font-medium">{item.annual_savings_amount ? `NLe ${item.annual_savings_amount.toLocaleString()}` : 'N/A'}</p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-4">
                          <Badge className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded-none text-xs">
                            Solar Panels
                          </Badge>
                          <Badge className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded-none text-xs">
                            Professional Installation
                          </Badge>
                          <Badge className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded-none text-xs">
                            Quality Assurance
                          </Badge>
                        </div>
                        
                        <Button 
                          onClick={() => router.push(`/portfolio/${item.id}`)}
                          className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-3 text-base font-medium rounded-none shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                          View Details
                          <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredPortfolio.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5 }}
                      className="group bg-gray-800 border border-gray-700 rounded-none overflow-hidden hover:shadow-xl transition-all duration-300"
                    >
                      <div className="flex flex-col md:flex-row">
                        <div className="md:w-1/3 relative">
                          <img
                            src={item.main_image_url}
                            alt={item.title}
                            className="w-full h-64 md:h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden" />
                          
                          {/* Category Badge */}
                          <Badge className="absolute top-4 left-4 bg-orange-500/90 text-white px-3 py-1 rounded-none shadow-lg">
                            {item.category}
                          </Badge>
                          
                          {/* Rating */}
                          <div className="absolute top-4 right-4 bg-gray-800/95 rounded-none px-3 py-1 flex items-center gap-1">
                            <Star className="w-4 h-4 text-orange-400 fill-current" />
                            <span className="text-white text-sm font-medium">{item.rating}</span>
                            <span className="text-white/60 text-xs">({item.review_count})</span>
                          </div>
                        </div>
                        
                        <div className="md:w-2/3 p-6">
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                            <div>
                              <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors">
                                {item.title}
                              </h3>
                              
                              <p className="text-white/60 mb-4 text-lg leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-white/60 mb-4 md:mb-0">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {item.location}
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(item.completion_date).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-gray-700 rounded-none p-3">
                              <p className="text-white/60 text-xs">Capacity</p>
                              <p className="text-white font-medium">{item.system_size_kw} kW</p>
                            </div>
                            <div className="bg-gray-700 rounded-none p-3">
                              <p className="text-white/60 text-xs">Savings</p>
                              <p className="text-white font-medium">{item.annual_savings_amount ? `NLe ${item.annual_savings_amount.toLocaleString()}` : 'N/A'}</p>
                            </div>
                            <div className="bg-gray-700 rounded-none p-3">
                              <p className="text-white/60 text-xs">Panels</p>
                              <p className="text-white font-medium">{item.panel_count || 'N/A'}</p>
                            </div>
                            <div className="bg-gray-700 rounded-none p-3">
                              <p className="text-white/60 text-xs">Rating</p>
                              <p className="text-white font-medium">{item.rating}/5</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mb-6">
                            <Badge className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-none">
                              Solar Panels
                            </Badge>
                            <Badge className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-none">
                              Professional Installation
                            </Badge>
                            <Badge className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-none">
                              Quality Assurance
                            </Badge>
                          </div>
                          
                          <Button 
                            onClick={() => router.push(`/portfolio/${item.id}`)}
                            className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-8 py-3 text-base font-medium rounded-none shadow-lg hover:shadow-xl transition-all duration-200"
                          >
                            View Details
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}
          
          {!isLoading && filteredPortfolio.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-800 rounded-none flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-white/30" />
              </div>
              <h3 className="text-2xl font-light text-white mb-4">No projects found</h3>
              <p className="text-white/60 mb-8 text-lg">Try adjusting your search criteria or category filter.</p>
              <Button 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-8 py-4 text-lg rounded-none"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
