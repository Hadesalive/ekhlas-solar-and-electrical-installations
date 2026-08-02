import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  completion_date: string;
  status: 'published' | 'draft' | 'archived';
  system_size_kw: number;
  panel_count: number;
  battery_capacity_kwh: number;
  project_cost: number;
  annual_savings_amount: number;
  payback_period_years: number;
  rating: number;
  review_count: number;
  main_image_url: string;
  before_photos: string[];
  after_photos: string[];
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface PortfolioFeature {
  id: string;
  project_id: string;
  feature_name: string;
}

export interface PortfolioTestimonial {
  id: string;
  project_id: string;
  customer_name: string;
  testimonial: string;
  rating: number;
  created_at: string;
}

export interface PortfolioProjectWithDetails extends PortfolioProject {
  features: PortfolioFeature[];
  testimonials: PortfolioTestimonial[];
}

// Fetch all portfolio projects
export const usePortfolioProjects = () => {
  return useQuery({
    queryKey: ['portfolio-projects'],
    queryFn: async (): Promise<PortfolioProject[]> => {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('completion_date', { ascending: false });

      if (error) {
        // console.error('Error fetching portfolio projects:', error);
        throw error;
      }

      return data || [];
    },
  });
};

// Fetch portfolio projects by category
export const usePortfolioProjectsByCategory = (category: string) => {
  return useQuery({
    queryKey: ['portfolio-projects', category],
    queryFn: async (): Promise<PortfolioProject[]> => {
      let query = supabase
        .from('portfolio_projects')
        .select('*')
        .order('completion_date', { ascending: false });

      if (category && category !== 'All') {
        query = query.eq('category', category);
      }

      const { data, error } = await query;

      if (error) {
        // console.error('Error fetching portfolio projects by category:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!category,
  });
};

// Fetch portfolio projects by status
export const usePortfolioProjectsByStatus = (status: string) => {
  return useQuery({
    queryKey: ['portfolio-projects', 'status', status],
    queryFn: async (): Promise<PortfolioProject[]> => {
      let query = supabase
        .from('portfolio_projects')
        .select('*')
        .order('completion_date', { ascending: false });

      if (status && status !== 'All') {
        query = query.eq('status', status.toLowerCase());
      }

      const { data, error } = await query;

      if (error) {
        // console.error('Error fetching portfolio projects by status:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!status,
  });
};

// Fetch single portfolio project with all details
export const usePortfolioProject = (id: string) => {
  return useQuery({
    queryKey: ['portfolio-project', id],
    queryFn: async (): Promise<PortfolioProjectWithDetails | null> => {
      if (!id) return null;

      // Fetch project details
      const { data: project, error: projectError } = await supabase
        .from('portfolio_projects')
        .select('*')
        .eq('id', id)
        .single();

      if (projectError) {
        // console.error('Error fetching portfolio project:', projectError);
        throw projectError;
      }

      if (!project) return null;

      // Fetch features
      const { data: features, error: featuresError } = await supabase
        .from('portfolio_features')
        .select('*')
        .eq('project_id', id);

      if (featuresError) {
        // console.error('Error fetching portfolio features:', featuresError);
        throw featuresError;
      }

      // Fetch testimonials
      const { data: testimonials, error: testimonialsError } = await supabase
        .from('portfolio_testimonials')
        .select('*')
        .eq('project_id', id);

      if (testimonialsError) {
        // console.error('Error fetching portfolio testimonials:', testimonialsError);
        throw testimonialsError;
      }

      return {
        ...project,
        features: features || [],
        testimonials: testimonials || [],
      };
    },
    enabled: !!id,
  });
};

// Fetch portfolio statistics
export const usePortfolioStats = () => {
  return useQuery({
    queryKey: ['portfolio-stats'],
    queryFn: async () => {
      const { data: projects, error } = await supabase
        .from('portfolio_projects')
        .select('*');

      if (error) {
        // console.error('Error fetching portfolio stats:', error);
        throw error;
      }

      const totalProjects = projects?.length || 0;
      const publishedProjects = projects?.filter(p => p.status === 'published').length || 0;
      const draftProjects = projects?.filter(p => p.status === 'draft').length || 0;
      const categories = new Set(projects?.map(p => p.category) || []).size;

      return {
        totalProjects,
        publishedProjects,
        draftProjects,
        categories,
      };
    },
  });
};

// Search portfolio projects
export const usePortfolioSearch = (searchQuery: string) => {
  return useQuery({
    queryKey: ['portfolio-search', searchQuery],
    queryFn: async (): Promise<PortfolioProject[]> => {
      if (!searchQuery.trim()) {
        const { data, error } = await supabase
          .from('portfolio_projects')
          .select('*')
          .order('completion_date', { ascending: false });

        if (error) {
          // console.error('Error fetching portfolio projects:', error);
          throw error;
        }

        return data || [];
      }

      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`)
        .order('completion_date', { ascending: false });

      if (error) {
        // console.error('Error searching portfolio projects:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!searchQuery,
  });
};

// Create new portfolio project
export const useCreatePortfolioProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (projectData: Omit<PortfolioProject, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .insert([{
          ...projectData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) {
        // console.error('Error creating portfolio project:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch portfolio data
      queryClient.invalidateQueries({ queryKey: ['portfolio-projects'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-stats'] });
    },
  });
};

// Update portfolio project
export const useUpdatePortfolioProject = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...projectData }: Partial<PortfolioProject> & { id: string }) => {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .update({
          ...projectData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        // console.error('Error updating portfolio project:', error);
        throw error;
      }

      return data;
    },
    onSuccess: (data) => {
      // Invalidate and refetch portfolio data
      queryClient.invalidateQueries({ queryKey: ['portfolio-projects'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-stats'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', data.id] });
    },
  });
};

// Delete portfolio project
export const useDeletePortfolioProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('portfolio_projects')
        .delete()
        .eq('id', id);

      if (error) {
        // console.error('Error deleting portfolio project:', error);
        throw error;
      }

      return id;
    },
    onSuccess: (id) => {
      // Invalidate and refetch portfolio data
      queryClient.invalidateQueries({ queryKey: ['portfolio-projects'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-stats'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', id] });
    },
  });
};

// Create a portfolio project feature (bullet point)
export const useCreatePortfolioFeature = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (feature: Omit<PortfolioFeature, 'id'>) => {
      const { data, error } = await supabase
        .from('portfolio_features')
        .insert([feature])
        .select()
        .single();

      if (error) {
        // console.error('Error creating portfolio feature:', error);
        throw error;
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', data.project_id] });
    },
  });
};

// Delete a portfolio project feature
export const useDeletePortfolioFeature = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: string; project_id: string }) => {
      const { error } = await supabase
        .from('portfolio_features')
        .delete()
        .eq('id', id);

      if (error) {
        // console.error('Error deleting portfolio feature:', error);
        throw error;
      }
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', variables.project_id] });
    },
  });
};

// Create a portfolio project testimonial
export const useCreatePortfolioTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (testimonial: Omit<PortfolioTestimonial, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('portfolio_testimonials')
        .insert([{ ...testimonial, created_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) {
        // console.error('Error creating portfolio testimonial:', error);
        throw error;
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', data.project_id] });
    },
  });
};

// Update a portfolio project testimonial
export const useUpdatePortfolioTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, project_id, ...updates }: Partial<PortfolioTestimonial> & { id: string; project_id: string }) => {
      const { data, error } = await supabase
        .from('portfolio_testimonials')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        // console.error('Error updating portfolio testimonial:', error);
        throw error;
      }

      return { ...data, project_id };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', data.project_id] });
    },
  });
};

// Delete a portfolio project testimonial
export const useDeletePortfolioTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: { id: string; project_id: string }) => {
      const { error } = await supabase
        .from('portfolio_testimonials')
        .delete()
        .eq('id', id);

      if (error) {
        // console.error('Error deleting portfolio testimonial:', error);
        throw error;
      }
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['portfolio-project', variables.project_id] });
    },
  });
};
