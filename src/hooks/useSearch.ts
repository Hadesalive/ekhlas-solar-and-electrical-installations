import { useQuery } from '@tanstack/react-query';
import { SearchService, SearchFilters } from '@/services/searchService';

// Search hook with debouncing
export const useSearch = (query: string, filters?: SearchFilters, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['search', query, filters],
    queryFn: () => SearchService.globalSearch(query, filters),
    enabled: enabled && query.length >= 2,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Search suggestions hook
export const useSearchSuggestions = () => {
  return useQuery({
    queryKey: ['search-suggestions'],
    queryFn: SearchService.getSearchSuggestions,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Search filters hook
export const useSearchFilters = () => {
  return useQuery({
    queryKey: ['search-filters'],
    queryFn: SearchService.getSearchFilters,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Recent searches hook (for future implementation)
export const useRecentSearches = () => {
  return useQuery({
    queryKey: ['recent-searches'],
    queryFn: () => {
      // For now, return empty array. In the future, this could be stored in localStorage or database
      return [];
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};
