"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Calendar,
  MapPin,
  Star,
  Grid3X3,
  List,
  Filter,
  X,
  Loader2,
  ListChecks
} from 'lucide-react';
import { usePortfolioProjects, usePortfolioStats, usePortfolioSearch, PortfolioProject, useCreatePortfolioProject, useUpdatePortfolioProject, useDeletePortfolioProject } from '@/hooks/usePortfolio';
import { portfolioProjectFormSchema, type PortfolioProjectFormData } from '@/schemas/portfolio';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast, Toast } from '@/components/ui/toast';
import { ProductMediaUpload, ProductMedia } from '@/components/ui/product-media-upload';
import PortfolioContentModal from './PortfolioContentModal';

const categories = ['All', 'Residential', 'Commercial', 'Off-Grid', 'Water Pumping', 'Hybrid', 'Street Lighting'];
const statuses = ['All', 'Published', 'Draft', 'Archived'];

export default function PortfolioTab() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioProject | null>(null);
  const [portfolioMedia, setPortfolioMedia] = useState<ProductMedia[]>([]);
  const [contentModalItem, setContentModalItem] = useState<PortfolioProject | null>(null);

  const { toast, toasts } = useToast();

  // Fetch data from database
  const { data: portfolioItems = [], isLoading: projectsLoading } = usePortfolioProjects();
  const { data: portfolioStats } = usePortfolioStats();
  const { data: searchResults, isLoading: searchLoading } = usePortfolioSearch(searchQuery);

  // CRUD operations
  const createProject = useCreatePortfolioProject();
  const updateProject = useUpdatePortfolioProject();
  const deleteProject = useDeletePortfolioProject();

  // Determine which data to use based on search
  const displayItems = searchQuery.trim() ? (searchResults || []) : portfolioItems;
  const isLoading = projectsLoading || searchLoading;

  const filteredPortfolio = displayItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus.toLowerCase();
    return matchesCategory && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'draft':
        return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400';
      case 'archived':
        return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
      default:
        return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this portfolio item?')) {
      try {
        await deleteProject.mutateAsync(id);
        toast.success('Project deleted successfully');
          } catch {
      toast.error('Failed to delete project', 'Please try again');
      // console.error('Delete error:', error);
    }
    }
  };

  const handleEdit = (item: PortfolioProject) => {
    setEditingItem(item);
    setShowAddModal(true);
    
    // Set existing media for editing
    if (item.main_image_url) {
      setPortfolioMedia([{
        id: 'existing-main',
        url: item.main_image_url,
        type: 'image' as const,
        alt: `${item.title} main image`,
        isPrimary: true
      }]);
    } else {
      setPortfolioMedia([]);
    }
  };

  const handleSubmit = async (data: PortfolioProjectFormData) => {
    try {
      // Get the primary image URL from media
      const primaryImage = portfolioMedia.find(m => m.isPrimary)?.url || '';
      
      const projectData = {
        ...data,
        main_image_url: primaryImage,
        // You can also add other media fields if needed
      };

      if (editingItem) {
        await updateProject.mutateAsync({ id: editingItem.id, ...projectData });
        toast.success('Project updated successfully');
      } else {
        await createProject.mutateAsync(projectData as any);
        toast.success('Project created successfully');
      }
      setShowAddModal(false);
      setEditingItem(null);
      setPortfolioMedia([]);
    } catch {
      toast.error(
        editingItem ? 'Failed to update project' : 'Failed to create project',
        'Please try again'
      );
      // console.error('Submit error:', error);
    }
  };

  // Form setup
  const form = useForm<PortfolioProjectFormData>({
    resolver: zodResolver(portfolioProjectFormSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'Residential',
      location: '',
      completion_date: '',
      status: 'draft',
      system_size_kw: undefined,
      panel_count: undefined,
      battery_capacity_kwh: undefined,
      project_cost: undefined,
      annual_savings_amount: undefined,
      payback_period_years: undefined,
      rating: undefined,
      review_count: undefined,
      main_image_url: '',
      before_photos: [],
      after_photos: [],
    },
  });

  // Reset form when editing item changes
  useEffect(() => {
    if (editingItem) {
      form.reset({
        title: editingItem.title,
        description: editingItem.description,
        category: editingItem.category,
        location: editingItem.location,
        completion_date: editingItem.completion_date,
        status: editingItem.status,
        system_size_kw: editingItem.system_size_kw,
        panel_count: editingItem.panel_count,
        battery_capacity_kwh: editingItem.battery_capacity_kwh,
        project_cost: editingItem.project_cost,
        annual_savings_amount: editingItem.annual_savings_amount,
        payback_period_years: editingItem.payback_period_years,
        rating: editingItem.rating,
        review_count: editingItem.review_count,
        main_image_url: editingItem.main_image_url,
        before_photos: editingItem.before_photos,
        after_photos: editingItem.after_photos,
      });
    } else {
      form.reset();
    }
  }, [editingItem, form]);

  return (
    <>
      {/* Toast notifications */}
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} />
      ))}
      
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Portfolio Management</h2>
            <p className="text-gray-600 dark:text-gray-400">Manage your solar installation portfolio and showcase projects</p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Portfolio Item
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Projects</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {isLoading ? '...' : portfolioStats?.totalProjects || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center">
                <Grid3X3 className="w-6 h-6 text-orange-500" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Published</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {isLoading ? '...' : portfolioStats?.publishedProjects || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Drafts</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {isLoading ? '...' : portfolioStats?.draftProjects || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center">
                <Edit className="w-6 h-6 text-yellow-500" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Categories</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {isLoading ? '...' : portfolioStats?.categories || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <Filter className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search portfolio items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500 rounded-xl"
            />
          </div>
          
          <div className="flex items-center gap-3">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 focus:border-orange-500 focus:ring-orange-500"
            >
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 focus:border-orange-500 focus:ring-orange-500"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-100 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg ${
                  viewMode === "list"
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-100 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-6"></div>
            <h3 className="text-2xl font-light text-gray-900 dark:text-gray-100 mb-4">Loading Projects...</h3>
          </div>
        )}

        {/* Portfolio Grid/List */}
        {!isLoading && (
          <>
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPortfolio.map((item) => (
                  <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200">
                    <div className="relative">
                      <img
                        src={item.main_image_url}
                        alt={item.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <Badge className={getStatusColor(item.status)}>
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Badge>
                      </div>
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-orange-500/20 text-orange-600 dark:text-orange-400">
                          {item.category}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-2">
                        {item.title}
                      </h3>
                      
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        {item.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {item.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(item.completion_date).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.rating}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">({item.review_count})</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                          className="flex-1 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setContentModalItem(item)}
                          title="Manage features & testimonials"
                          className="border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl"
                        >
                          <ListChecks className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          className="border-red-200 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPortfolio.map((item) => (
                  <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-lg transition-all duration-200">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="md:w-1/4">
                        <img
                          src={item.main_image_url}
                          alt={item.title}
                          className="w-full h-32 md:h-24 object-cover rounded-xl"
                        />
                      </div>
                      
                      <div className="md:w-2/4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {item.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(item.status)}>
                              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                            </Badge>
                            <Badge className="bg-orange-500/20 text-orange-600 dark:text-orange-400">
                              {item.category}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                          {item.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {item.location}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(item.completion_date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            {item.rating} ({item.review_count})
                          </div>
                        </div>
                      </div>
                      
                      <div className="md:w-1/4 flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                          className="w-full border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setContentModalItem(item)}
                          className="w-full border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl"
                        >
                          <ListChecks className="w-4 h-4 mr-2" />
                          Content
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          className="w-full border-red-200 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* No Results State */}
        {!isLoading && filteredPortfolio.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Grid3X3 className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">No portfolio items found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Try adjusting your search criteria or filters.</p>
            <Button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedStatus('All');
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-6 py-3 rounded-xl"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  {editingItem ? 'Edit Portfolio Item' : 'Add Portfolio Item'}
                </h3>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingItem(null);
                    form.reset();
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Project title"
                    {...form.register('title')}
                    className="w-full"
                  />
                  {form.formState.errors.title && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.title.message}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    placeholder="Project description"
                    {...form.register('description')}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:border-orange-500 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                    rows={3}
                  />
                  {form.formState.errors.description && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.description.message}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <select 
                      id="category"
                      {...form.register('category')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:border-orange-500 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                    >
                      {categories.slice(1).map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                    {form.formState.errors.category && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.category.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <select 
                      id="status"
                      {...form.register('status')}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:border-orange-500 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                    {form.formState.errors.status && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.status.message}</p>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      placeholder="Project location"
                      {...form.register('location')}
                      className="w-full"
                    />
                    {form.formState.errors.location && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.location.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="completion_date">Completion Date</Label>
                    <Input
                      id="completion_date"
                      type="date"
                      {...form.register('completion_date')}
                      className="w-full"
                    />
                    {form.formState.errors.completion_date && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.completion_date.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="system_size_kw">System Size (kW)</Label>
                    <Input
                      id="system_size_kw"
                      type="number"
                      step="0.1"
                      placeholder="8.5"
                      {...form.register('system_size_kw', { valueAsNumber: true })}
                      className="w-full"
                    />
                    {form.formState.errors.system_size_kw && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.system_size_kw.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="panel_count">Panel Count</Label>
                    <Input
                      id="panel_count"
                      type="number"
                      placeholder="24"
                      {...form.register('panel_count', { valueAsNumber: true })}
                      className="w-full"
                    />
                    {form.formState.errors.panel_count && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.panel_count.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="project_cost">Project Cost</Label>
                    <Input
                      id="project_cost"
                      type="number"
                      step="0.01"
                      placeholder="45000.00"
                      {...form.register('project_cost', { valueAsNumber: true })}
                      className="w-full"
                    />
                    {form.formState.errors.project_cost && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.project_cost.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="annual_savings_amount">Annual Savings</Label>
                    <Input
                      id="annual_savings_amount"
                      type="number"
                      step="0.01"
                      placeholder="8500.00"
                      {...form.register('annual_savings_amount', { valueAsNumber: true })}
                      className="w-full"
                    />
                    {form.formState.errors.annual_savings_amount && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.annual_savings_amount.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rating">Rating (1-5)</Label>
                    <Input
                      id="rating"
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      placeholder="4.9"
                      {...form.register('rating', { valueAsNumber: true })}
                      className="w-full"
                    />
                    {form.formState.errors.rating && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.rating.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="review_count">Review Count</Label>
                    <Input
                      id="review_count"
                      type="number"
                      placeholder="28"
                      {...form.register('review_count', { valueAsNumber: true })}
                      className="w-full"
                    />
                    {form.formState.errors.review_count && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.review_count.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label>Portfolio Media</Label>
                  <ProductMediaUpload
                    onMediaChange={setPortfolioMedia}
                    initialMedia={portfolioMedia}
                  />
                  {form.formState.errors.main_image_url && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.main_image_url.message}</p>
                  )}
                </div>
                
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddModal(false);
                      setEditingItem(null);
                      setPortfolioMedia([]);
                      form.reset();
                    }}
                    className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createProject.isPending || updateProject.isPending}
                    className="bg-orange-500 hover:bg-orange-600 text-white border-0 px-6 py-2 rounded-xl"
                  >
                    {(createProject.isPending || updateProject.isPending) ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {editingItem ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      editingItem ? 'Update' : 'Create'
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Manage Features & Testimonials Modal */}
        {contentModalItem && (
          <PortfolioContentModal
            project={contentModalItem}
            onClose={() => setContentModalItem(null)}
            toast={toast}
          />
        )}
      </div>
    </>
  );
} 