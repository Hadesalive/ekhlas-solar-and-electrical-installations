"use client";

import { 
  KeyboardArrowDown
} from "@mui/icons-material";
import { SolarPower } from "@mui/icons-material";
import { 
  Dashboard, 
  ShoppingCart, 
  TrendingUp, 
  People,
  Support,
  Receipt,
  Search
} from "@mui/icons-material";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import QuickActionsPanel from "./QuickActionsPanel";
import Breadcrumbs from "./Breadcrumbs";

interface DashboardHeaderProps {
  onSearchClick: () => void;
  activeTab: string;
  // eslint-disable-next-line no-unused-vars
  onTabChange: (_tabId: string) => void;
}

export default function DashboardHeader({ onSearchClick, activeTab, onTabChange }: DashboardHeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const tabs = [
    { id: "overview", label: "Overview", icon: Dashboard },
    { id: "products", label: "Products", icon: ShoppingCart },
    { id: "orders", label: "Orders", icon: TrendingUp },
    { id: "customers", label: "Customers", icon: People },
    { id: "portfolio", label: "Portfolio", icon: SolarPower },
    { id: "invoices", label: "Invoices", icon: Receipt },
    { id: "tickets", label: "Tickets", icon: Support }
  ];

  const getBreadcrumbItems = () => {
    const currentTab = tabs.find(tab => tab.id === activeTab);
    if (!currentTab) return [];
    
    return [
      { label: currentTab.label, icon: currentTab.icon }
    ];
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumbs with Brand on Right */}
      <div className="flex items-center justify-between">
        <Breadcrumbs items={getBreadcrumbItems()} />
        
        {/* Brand on Right */}
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-sm">
            <SolarPower className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-tight">
              UPS Systems
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">Solar Energy Management</p>
          </div>
        </div>
      </div>
      
      {/* Main Header */}
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Left - Navigation Tabs */}
        <div className="flex items-center space-x-1 bg-gray-100/50 dark:bg-gray-800/50 rounded-2xl p-1.5 backdrop-blur-sm">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "text-orange-600 bg-white dark:bg-gray-700 shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              }`}
            >
              <div className="flex items-center space-x-2">
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden text-xs">{tab.label.slice(0, 3)}</span>
              </div>
            </button>
          ))}
        </div>
        
        {/* Mobile Navigation - Dropdown */}
        <div className="md:hidden relative" ref={mobileMenuRef}>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-100/50 dark:bg-gray-800/50 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300"
          >
            {(() => {
              const currentTab = tabs.find(tab => tab.id === activeTab);
              if (!currentTab) return null;
              return (
                <>
                  <currentTab.icon className="w-4 h-4" />
                  <span>{currentTab.label}</span>
                  <KeyboardArrowDown className={`w-4 h-4 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} />
                </>
              );
            })()}
          </button>
          
          {/* Mobile Dropdown Menu */}
          {isMobileMenuOpen && (
            <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    onTabChange(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "text-orange-600 bg-orange-50 dark:bg-orange-900/20"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700"
                  } ${tab.id === tabs[0].id ? 'rounded-t-xl' : ''} ${tab.id === tabs[tabs.length - 1].id ? 'rounded-b-xl' : ''}`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Right - Actions */}
        <div className="flex items-center space-x-2">
          {/* Website/Landing Page Button */}
          <Link
            href="/"
            className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm"
            title="Go to Website"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45 1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </Link>
          
          {/* Search */}
          <button
            onClick={onSearchClick}
            className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm"
          >
            <Search className="w-4 h-4" />
          </button>
          
          {/* Quick Actions */}
          <QuickActionsPanel />
        </div>
      </div>
    </div>
  );
}
