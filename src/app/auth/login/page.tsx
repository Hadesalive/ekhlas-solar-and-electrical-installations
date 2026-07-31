"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useUserRole } from '@/hooks/useUserRole';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sun, Mail, Lock, Eye, EyeOff, Building2, User } from 'lucide-react';

function LoginContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [userRole, setUserRole] = useState<'admin' | 'customer'>('admin');
  
  const searchParams = useSearchParams();

  // Read role from URL parameters
  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'customer' || roleParam === 'admin') {
      setUserRole(roleParam);
    }
  }, [searchParams]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { signIn, user, loading } = useAuth();
  const { role, loading: roleLoading } = useUserRole();
  const router = useRouter();

  // Redirect if already logged in and role is loaded
  useEffect(() => {
    console.log('🔍 Login redirect check:', { 
      loading, 
      roleLoading, 
      user: !!user, 
      userId: user?.id, 
      userEmail: user?.email,
      role,
      readyToRedirect: !loading && !roleLoading && user && role 
    });
    
    if (!loading && !roleLoading && user && role) {
      console.log('✅ Redirecting user with role:', role);
      if (role === 'customer') {
        console.log('👤 Redirecting to customer portal');
        router.push('/customer-portal');
      } else if (role === 'admin' || role === 'staff') {
        console.log('🔧 Redirecting to dashboard');
        router.push('/dashboard');
      }
      // If role is something else, don't redirect - let them stay on login
    } else if (!loading && !roleLoading && user && !role) {
      console.log('⚠️ User authenticated but no role found');
    }
  }, [user, loading, role, roleLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    try {
      // Use the actual signIn function from AuthContext
      const { error } = await signIn(email, password);
      
      if (error) {
        setError(error.message);
      } else {
        // Success - the useEffect will handle the redirect based on user role
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    }
    
    setIsLoading(false);
  };

  // Show loading spinner while checking auth state or role
  if (loading || roleLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full animate-pulse"></div>
          <span className="text-white/80">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background gradient overlay for sophistication */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900/50 via-black to-black"></div>
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo and Brand */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-2xl">
              <Sun className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-extralight text-white mb-2">Welcome Back</h1>
          <p className="text-white/70 font-light">
            Sign in to your UPS Systems account
          </p>
        </div>

        {/* Login Form */}
        <Card className="bg-gray-900/80 backdrop-blur-md border border-gray-800/50 shadow-2xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-light text-center text-white">
              Sign In
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message */}
              {error && (
                <div className="bg-gradient-to-r from-red-900/20 to-red-800/20 border border-red-700/50 text-red-200 p-3 rounded-lg backdrop-blur-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✕</span>
                    </div>
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-white/80">
                  Sign in as
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setUserRole('admin')}
                    className={`flex items-center justify-center space-x-2 p-3 rounded-lg border-2 transition-all duration-200 ${
                      userRole === 'admin'
                        ? 'border-orange-500 bg-orange-500/20 text-orange-400 shadow-lg'
                        : 'border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300 hover:bg-gray-800/50'
                    }`}
                  >
                    <Building2 className="w-5 h-5" />
                    <span className="font-medium">Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserRole('customer')}
                    className={`flex items-center justify-center space-x-2 p-3 rounded-lg border-2 transition-all duration-200 ${
                      userRole === 'customer'
                        ? 'border-orange-500 bg-orange-500/20 text-orange-400 shadow-lg'
                        : 'border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300 hover:bg-gray-800/50'
                    }`}
                  >
                    <User className="w-5 h-5" />
                    <span className="font-medium">Customer</span>
                  </button>
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-white/80">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="pl-10 bg-gray-800/50 border-gray-700 focus:border-orange-500 focus:ring-orange-500/20 text-white placeholder-gray-500 backdrop-blur-sm"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-white/80">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-10 bg-gray-800/50 border-gray-700 focus:border-orange-500 focus:ring-orange-500/20 text-white placeholder-gray-500 backdrop-blur-sm"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-400"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Forgot Password Link */}
              <div className="text-right">
                <Link 
                  href="/auth/forgot-password" 
                  className="text-sm text-orange-400 hover:text-orange-300 font-medium transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>

              {/* Sign In Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  `Sign In as ${userRole === 'admin' ? 'Admin' : 'Customer'}`
                )}
              </Button>
            </form>

            {/* Sign Up Link */}
            <div className="text-center pt-4 border-t border-gray-800/50">
              <p className="text-sm text-gray-400">
                Don&apos;t have an account?{' '}
                <Link 
                  href="/auth/signup" 
                  className="text-orange-400 hover:text-orange-300 font-medium transition-colors"
                >
                  Sign up here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            © 2024 UPS Systems Rescue. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full animate-pulse"></div>
          <span className="text-white/80">Loading...</span>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
