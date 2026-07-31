"use client";

import { ChevronRight, Home, Close } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<any>;
  isBrand?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);

  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isExpanded) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isExpanded]);

  const handleClick = (href?: string) => {
    if (href) {
      router.push(href);
    }
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      {/* Compact Breadcrumb View */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        >
          <Home className="w-3 h-3" />
          <span className="font-medium">Dashboard</span>
        </button>
        
        {items.map((item, index) => (
          <div key={index} className="flex items-center space-x-2">
            <ChevronRight className="w-3 h-3 text-gray-400" />
            {item.href ? (
              <button
                onClick={() => handleClick(item.href)}
                className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors font-medium"
              >
                {item.icon && <item.icon className="w-3 h-3 inline mr-1" />}
                {item.label}
              </button>
            ) : (
              <span className={`font-medium ${item.isBrand ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-gray-100'}`}>
                {item.icon && <item.icon className={`${item.isBrand ? 'w-4 h-4' : 'w-3 h-3'} inline mr-1`} />}
                {item.label}
              </span>
            )}
          </div>
        ))}

        {/* Expand Button */}
        <button
          onClick={toggleExpanded}
          className="ml-2 px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"
        >
          Expand
        </button>
      </div>

      {/* Full Screen Breadcrumb Overlay */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={toggleExpanded}
            />
            
            {/* Content Container */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white/20 dark:bg-gray-900/20 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 max-w-5xl w-full mx-6 max-h-[90vh] overflow-y-auto"
            >
              {/* Close Button */}
              <button
                onClick={toggleExpanded}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <Close className="w-5 h-5" />
              </button>

              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-light text-gray-900 dark:text-white mb-2">
                  Navigation Path
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Your current location in the dashboard
                </p>
              </div>

              {/* Breadcrumb Items */}
              <div className="space-y-4">
                {/* Dashboard Home */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                  onClick={() => {
                    router.push('/dashboard');
                    toggleExpanded();
                  }}
                >
                  <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                    <Home className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">Dashboard</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Main dashboard</div>
                  </div>
                </motion.div>

                {/* Breadcrumb Items */}
                {items.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 + (index + 1) * 0.1 }}
                    className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                      {item.icon ? (
                        <item.icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      ) : (
                        <div className="w-2 h-2 bg-gray-400 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {item.label}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {item.href ? 'Click to navigate' : 'Current page'}
                      </div>
                    </div>
                    {item.href && (
                      <button
                        onClick={() => {
                          handleClick(item.href);
                          toggleExpanded();
                        }}
                        className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Go
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Use the expand button to quickly access this navigation overview
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
