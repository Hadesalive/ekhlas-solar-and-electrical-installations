import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface UserRoleData {
  role: string;
  first_name: string;
  last_name: string;
  status: string;
}

export function useUserRole() {
  const { user } = useAuth();
  const [userRole, setUserRole] = useState<UserRoleData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) {
      setUserRole(null);
      setLoading(false);
      return;
    }

    const fetchUserRole = async () => {
      setLoading(true);
      setError(null);
      
      // console.log('useUserRole: Fetching role for user:', user.id);
      
      try {
        const { data, error: dbError } = await supabase
          .from('users')
          .select('role, first_name, last_name, status')
          .eq('id', user.id)
          .single();

        // console.log('useUserRole: Database response:', { data, error: dbError });

        if (dbError) {
          // console.error('useUserRole: Error fetching user role:', dbError);
          setError('Failed to fetch user data');
          setUserRole(null);
        } else if (data) {
          // console.log('useUserRole: Setting user role data:', data);
          setUserRole(data);
        } else {
          // console.log('useUserRole: No data returned from database');
          setUserRole(null);
        }
      } catch {
        // console.error('useUserRole: Error in fetchUserRole:', err);
        setError('Failed to fetch user data');
        setUserRole(null);
      } finally {
        setLoading(false);
        // console.log('useUserRole: Loading completed');
      }
    };

    fetchUserRole();
  }, [user?.id]);

  return {
    userRole,
    loading,
    error,
    // Convenience getters
    role: userRole?.role || null,
    firstName: userRole?.first_name || null,
    lastName: userRole?.last_name || null,
    status: userRole?.status || null,
    // Check if user has specific role
    hasRole: (role: string) => userRole?.role === role,
    isCustomer: () => userRole?.role === 'customer',
    isAdmin: () => userRole?.role === 'admin',
    isStaff: () => userRole?.role === 'staff',
  };
}
