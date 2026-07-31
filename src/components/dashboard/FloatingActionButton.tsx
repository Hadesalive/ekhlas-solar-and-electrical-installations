"use client";

import { useState } from "react";
import { Add, Close, ShoppingCart, TrendingUp, People, Settings } from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface FloatingActionButtonProps {
  variant?: 'default' | 'expanded';
}

export default function FloatingActionButton({ variant = 'default' }: FloatingActionButtonProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const router = useRouter();

  const quickActions = [
    { icon: ShoppingCart, label: 'Add Product', action: () => router.push('/dashboard?tab=products'), color: 'from-green-500 to-green-600' },
    { icon: TrendingUp, label: 'New Order', action: () => router.push('/dashboard?tab=orders'), color: 'from-blue-500 to-blue-600' },
    { icon: People, label: 'Add Customer', action: () => router.push('/dashboard?tab=customers'), color: 'from-purple-500 to-purple-600' },
    { icon: Settings, label: 'Settings', action: () => router.push('/dashboard/settings'), color: 'from-orange-500 to-orange-600' }
  ];

  if (variant === 'expanded') {
    return (
      <div className="fixed bottom-8 right-8 z-50">
        {isExpanded && (
          <div className="absolute bottom-16 right-0 mb-4 space-y-3">
            {quickActions.map((action, index) => (
              <div key={index} className="flex items-center space-x-3">
                <Button
                  onClick={action.action}
                  className={`bg-gradient-to-r ${action.color} hover:scale-110 transition-all duration-300 rounded-full w-12 h-12 shadow-lg`}
                >
                  <action.icon className="w-5 h-5 text-white" />
                </Button>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl px-3 py-1 rounded-full shadow-lg">
                  {action.label}
                </span>
              </div>
            ))}
          </div>
        )}
        
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-full w-16 h-16 shadow-2xl hover:scale-110 transition-all duration-300"
        >
          {isExpanded ? <Close className="w-6 h-6" /> : <Add className="w-6 h-6" />}
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <Button
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-full w-16 h-16 shadow-2xl hover:scale-110 transition-all duration-300"
      >
        {isExpanded ? <Close className="w-6 h-6" /> : <Add className="w-6 h-6" />}
      </Button>
      
      {isExpanded && (
        <div className="absolute bottom-16 right-0 mb-4 space-y-3">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              onClick={action.action}
              className={`bg-gradient-to-r ${action.color} hover:scale-110 transition-all duration-300 rounded-full w-12 h-12 shadow-lg`}
            >
              <action.icon className="w-5 h-5 text-white" />
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
