"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

import DashboardHeader from '@/components/dashboard/DashboardHeader';
import ProductsTab from '@/components/dashboard/ProductsTab';
import PortfolioTab from '@/components/dashboard/PortfolioTab';
import ProductFormModal from '@/components/dashboard/ProductFormModal';
import { Product } from '@/types/database';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'products' | 'portfolio'>('products');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardHeader activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="mt-8">
          {activeTab === 'products' ? (
            <ProductsTab
              onAddProduct={() => setShowProductForm(true)}
              onEditProduct={(product) => {
                setEditingProduct(product);
                setShowProductForm(true);
              }}
            />
          ) : (
            <PortfolioTab />
          )}
        </div>

        <ProductFormModal
          open={showProductForm}
          editingProduct={editingProduct}
          onClose={() => {
            setShowProductForm(false);
            setEditingProduct(null);
          }}
        />
      </div>
    </div>
  );
}
