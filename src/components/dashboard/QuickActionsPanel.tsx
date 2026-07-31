"use client";

import { useState, useRef, useEffect } from "react";
import { 
  AccountCircle, 
  Logout, 
  Settings, 
  Help,
  KeyboardArrowDown
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { UserService } from "@/services/api";
import { useQuery } from "@tanstack/react-query";





export default function QuickActionsPanel() {
  const { signOut } = useAuth();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Get real user data
  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: UserService.getCurrentUser,
  });



  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      // The AuthContext will handle redirecting to /auth/login
    } catch {
      // console.error('Error logging out:', error);
    }
  };





  return (
    <div className="flex items-center space-x-2">
      {/* User Menu */}
      <div className="relative" ref={userMenuRef}>
        <button
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-semibold">
              {userLoading ? '...' : 
                currentUser ? 
                  (currentUser.first_name && currentUser.last_name ? 
                    `${currentUser.first_name[0]}${currentUser.last_name[0]}` : 
                    currentUser.email?.[0]?.toUpperCase() || 'U'
                  ) : 
                  'U'
              }
            </span>
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:block">
            {userLoading ? 'Loading...' : 
              currentUser ? 
                (currentUser.first_name && currentUser.last_name ? 
                  `${currentUser.first_name} ${currentUser.last_name}` : 
                  currentUser.email || 'User'
                ) : 
                'User'
            }
          </span>
          <KeyboardArrowDown className="w-3 h-3" />
        </button>

        {/* User Menu Dropdown */}
        {showUserMenu && (
          <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-50">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <span className="text-white text-lg font-semibold">
                  {userLoading ? '...' : 
                    currentUser ? 
                      (currentUser.first_name && currentUser.last_name ? 
                        `${currentUser.first_name[0]}${currentUser.last_name[0]}` : 
                        currentUser.email?.[0]?.toUpperCase() || 'U'
                      ) : 
                      'U'
                  }
                </span>
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {userLoading ? 'Loading...' : 
                  currentUser ? 
                    (currentUser.first_name && currentUser.last_name ? 
                      `${currentUser.first_name} ${currentUser.last_name}` : 
                      currentUser.email || 'User'
                    ) : 
                    'User'
                }
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {userLoading ? 'Loading...' : currentUser?.role || 'User'}
              </p>
            </div>
            
            <div className="space-y-2">
              <Button
                variant="ghost"
                className="w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm h-9"
                onClick={() => router.push('/dashboard/settings')}
              >
                <AccountCircle className="w-4 h-4 mr-3" />
                Profile Settings
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm h-9"
                onClick={() => router.push('/dashboard/settings')}
              >
                <Settings className="w-4 h-4 mr-3" />
                Preferences
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm h-9"
              >
                <Help className="w-4 h-4 mr-3" />
                Help & Support
              </Button>
            </div>
            
            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
              <Button
                variant="ghost"
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 text-sm h-9"
                onClick={handleLogout}
              >
                <Logout className="w-4 h-4 mr-3" />
                Sign Out
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
