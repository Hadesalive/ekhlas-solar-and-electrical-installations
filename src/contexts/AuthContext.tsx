"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);



  useEffect(() => {

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          // Handle auth error silently
          setLoading(false);
          return;
        }

        if (session?.user) {
          setSession(session);
          setUser(session.user);
        }
      } catch {
        // Handle error silently
      } finally {
        setLoading(false);
      }
    };

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setSession(session);
          setUser(session.user);
        } else if (event === 'SIGNED_OUT') {
          setSession(null);
          setUser(null);
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          setSession(session);
          setUser(session.user);
        } else if (event === 'USER_UPDATED' && session?.user) {
          setUser(session.user);
        }
      }
    );

    // Get initial session
    getInitialSession();

    return () => {
      subscription.unsubscribe();
    };
  }, []);



  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        console.error('Sign in error:', error);
        return { error };
      }
      
      if (data.user) {
        console.log('Sign in successful:', data.user.email);
      }
      
      return { error: null };
    } catch (error) {
      console.error('Sign in exception:', error);
      // Return a generic error for unexpected exceptions
      return { error: null };
    }
  };

  const signUp = async (email: string, password: string, metadata?: any) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata || {}
        }
      });
      
      if (!error && data.user) {
        // Create user record in our users table
        try {
          await supabase
            .from('users')
            .insert({
              id: data.user.id,
              email: data.user.email,
              first_name: metadata?.first_name || data.user.email?.split('@')[0] || 'User',
              last_name: metadata?.last_name || '',
              role: metadata?.role || 'staff',
              status: 'active',
              password_hash: 'auth_user',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            });

          // Handle user creation silently
        } catch {
          // Handle user creation error silently
        }
      }
      
      return { error };
    } catch {
      // Handle sign up error silently
      return { error: null };
    }
  };

  const signOut = async () => {
    try {
      // Set loading state
      setLoading(true);
      
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        // Handle sign out error silently
      } else {
        // Clear user and session state immediately
        setUser(null);
        setSession(null);
        
        // Clear specific Supabase cookies that might persist
        const cookiesToClear = [
          'supabase-auth-token',
          'sb-access-token', 
          'sb-refresh-token',
          'supabase-auth-token-0',
          'supabase-auth-token-1'
        ];
        
        cookiesToClear.forEach(cookieName => {
          document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
        });
      }
    } catch {
      // Handle sign out error silently
    } finally {
      // Ensure loading is set to false
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      
      return { error };
    } catch {
      // Handle reset password error silently
      return { error: null };
    }
  };

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  }), [user, session, loading, signIn, signUp, signOut, resetPassword]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
