"use client";

import Image from "next/image";
import { Package, Image as ImageIcon, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface DashboardHeaderProps {
  activeTab: 'products' | 'portfolio';
  onTabChange: (tabId: 'products' | 'portfolio') => void;
}

const tabs = [
  { id: 'products' as const, label: 'Products', icon: Package },
  { id: 'portfolio' as const, label: 'Portfolio', icon: ImageIcon },
];

export default function DashboardHeader({ activeTab, onTabChange }: DashboardHeaderProps) {
  const { signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/auth/login');
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center space-x-2 min-w-0 flex-shrink-0">
        <Image
          src="/logo-icon.png"
          alt="Ekhlas Solar"
          width={52}
          height={32}
          className="h-8 w-auto flex-shrink-0"
        />
        <div className="hidden xs:block min-w-0">
          <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight truncate">
            Ekhlas <span className="text-orange-500">Solar</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">Admin</p>
        </div>
      </div>

      <div className="flex items-center space-x-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl p-1.5 backdrop-blur-sm flex-shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative px-2.5 sm:px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "text-orange-600 bg-white dark:bg-gray-700 shadow-sm"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/50"
            }`}
          >
            <div className="flex items-center space-x-2">
              <tab.icon className="w-4 h-4" />
              <span className="hidden xs:inline">{tab.label}</span>
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={handleSignOut}
        className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm flex-shrink-0"
        title="Sign out"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
}
