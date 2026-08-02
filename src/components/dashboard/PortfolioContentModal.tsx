"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus, Trash2, Edit, Star, Loader2 } from 'lucide-react';
import {
  PortfolioProject,
  PortfolioTestimonial,
  usePortfolioProject,
  useCreatePortfolioFeature,
  useDeletePortfolioFeature,
  useCreatePortfolioTestimonial,
  useUpdatePortfolioTestimonial,
  useDeletePortfolioTestimonial,
} from '@/hooks/usePortfolio';

interface PortfolioContentModalProps {
  project: PortfolioProject;
  onClose: () => void;
  toast: {
    // eslint-disable-next-line no-unused-vars
    success: (_title: string, _description?: string) => void;
    // eslint-disable-next-line no-unused-vars
    error: (_title: string, _description?: string) => void;
  };
}

export default function PortfolioContentModal({ project, onClose, toast }: PortfolioContentModalProps) {
  const { data: details, isLoading } = usePortfolioProject(project.id);

  const [newFeature, setNewFeature] = useState('');
  const createFeature = useCreatePortfolioFeature();
  const deleteFeature = useDeletePortfolioFeature();

  const [testimonialForm, setTestimonialForm] = useState({ customer_name: '', testimonial: '', rating: 5 });
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const createTestimonial = useCreatePortfolioTestimonial();
  const updateTestimonial = useUpdatePortfolioTestimonial();
  const deleteTestimonial = useDeletePortfolioTestimonial();

  const handleAddFeature = async () => {
    if (!newFeature.trim()) return;
    try {
      await createFeature.mutateAsync({ project_id: project.id, feature_name: newFeature.trim() });
      setNewFeature('');
    } catch {
      toast.error('Failed to add feature', 'Please try again');
    }
  };

  const handleFeatureKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddFeature();
    }
  };

  const handleDeleteFeature = async (id: string) => {
    try {
      await deleteFeature.mutateAsync({ id, project_id: project.id });
    } catch {
      toast.error('Failed to remove feature', 'Please try again');
    }
  };

  const resetTestimonialForm = () => {
    setTestimonialForm({ customer_name: '', testimonial: '', rating: 5 });
    setEditingTestimonialId(null);
  };

  const handleStartEditTestimonial = (t: PortfolioTestimonial) => {
    setEditingTestimonialId(t.id);
    setTestimonialForm({ customer_name: t.customer_name, testimonial: t.testimonial, rating: t.rating });
  };

  const handleSaveTestimonial = async () => {
    if (!testimonialForm.customer_name.trim() || !testimonialForm.testimonial.trim()) return;
    try {
      if (editingTestimonialId) {
        await updateTestimonial.mutateAsync({
          id: editingTestimonialId,
          project_id: project.id,
          customer_name: testimonialForm.customer_name.trim(),
          testimonial: testimonialForm.testimonial.trim(),
          rating: testimonialForm.rating,
        });
        toast.success('Testimonial updated');
      } else {
        await createTestimonial.mutateAsync({
          project_id: project.id,
          customer_name: testimonialForm.customer_name.trim(),
          testimonial: testimonialForm.testimonial.trim(),
          rating: testimonialForm.rating,
        });
        toast.success('Testimonial added');
      }
      resetTestimonialForm();
    } catch {
      toast.error(editingTestimonialId ? 'Failed to update testimonial' : 'Failed to add testimonial', 'Please try again');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await deleteTestimonial.mutateAsync({ id, project_id: project.id });
    } catch {
      toast.error('Failed to remove testimonial', 'Please try again');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div className="min-w-0">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Manage Project Content</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{project.title}</p>
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-orange-500" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Features */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">Features</h4>
              <div className="flex flex-wrap gap-2 mb-4">
                {details?.features.length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No features yet.</p>
                )}
                {details?.features.map((feature) => (
                  <span
                    key={feature.id}
                    className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm px-3 py-1.5 rounded-full"
                  >
                    {feature.feature_name}
                    <button
                      onClick={() => handleDeleteFeature(feature.id)}
                      disabled={deleteFeature.isPending}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Monitoring app included"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  onKeyDown={handleFeatureKeyDown}
                  className="flex-1 bg-white dark:bg-gray-800"
                />
                <Button
                  onClick={handleAddFeature}
                  disabled={!newFeature.trim() || createFeature.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Testimonials */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">Testimonials</h4>
              <div className="space-y-3 mb-4">
                {details?.testimonials.length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No testimonials yet.</p>
                )}
                {details?.testimonials.map((t) => (
                  <div key={t.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900 dark:text-gray-100 truncate">{t.customer_name}</span>
                          <span className="flex items-center gap-0.5 text-yellow-500 flex-shrink-0">
                            {Array.from({ length: t.rating }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{t.testimonial}</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleStartEditTestimonial(t)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteTestimonial(t.id)}
                          disabled={deleteTestimonial.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-3">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {editingTestimonialId ? 'Edit Testimonial' : 'Add Testimonial'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="testimonialName">Customer Name</Label>
                    <Input
                      id="testimonialName"
                      value={testimonialForm.customer_name}
                      onChange={(e) => setTestimonialForm(prev => ({ ...prev, customer_name: e.target.value }))}
                      className="mt-1 bg-white dark:bg-gray-800"
                    />
                  </div>
                  <div>
                    <Label htmlFor="testimonialRating">Rating (1-5)</Label>
                    <select
                      id="testimonialRating"
                      value={testimonialForm.rating}
                      onChange={(e) => setTestimonialForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white"
                    >
                      {[1, 2, 3, 4, 5].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="testimonialText">Testimonial</Label>
                  <textarea
                    id="testimonialText"
                    rows={3}
                    value={testimonialForm.testimonial}
                    onChange={(e) => setTestimonialForm(prev => ({ ...prev, testimonial: e.target.value }))}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 dark:text-white"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleSaveTestimonial}
                    disabled={
                      !testimonialForm.customer_name.trim() ||
                      !testimonialForm.testimonial.trim() ||
                      createTestimonial.isPending ||
                      updateTestimonial.isPending
                    }
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {editingTestimonialId
                      ? (updateTestimonial.isPending ? 'Saving...' : 'Save Changes')
                      : (createTestimonial.isPending ? 'Adding...' : 'Add Testimonial')}
                  </Button>
                  {editingTestimonialId && (
                    <Button variant="ghost" onClick={resetTestimonialForm} className="text-gray-600 dark:text-gray-300">
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
