"use client";

import { useState } from "react";
import { 
  X, 
  Notifications, 
  Check, 
  MarkEmailRead
} from "@mui/icons-material";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useNotifications, useUnreadNotificationCount, useMarkNotificationAsRead, useMarkAllNotificationsAsRead } from "@/hooks/useNotifications";
import LoadingSkeleton from "./LoadingSkeleton";

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [showAll, setShowAll] = useState(false);
  
  // Notification hooks
  const { data: notifications, isLoading } = useNotifications(showAll ? 50 : 10);
  const { data: unreadCount } = useUnreadNotificationCount();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();

  if (!isOpen) return null;

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead.mutateAsync(id);
    } catch {
      // console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead.mutateAsync();
    } catch {
      // console.error('Failed to mark all notifications as read:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'low_stock': return '📦';
      case 'new_order': return '🛒';
      case 'payment_received': return '💰';
      case 'maintenance_due': return '🔧';
      case 'system_alert': return '⚠️';
      case 'customer_activity': return '👤';
      default: return '📢';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-end p-4 pt-20">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-96 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
              <Notifications className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Notifications</h2>
              {unreadCount && unreadCount > 0 && (
                <Badge className="bg-orange-600 text-white text-xs">
                  {unreadCount} unread
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              disabled={markAllAsRead.isPending}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
              title="Mark all as read"
            >
              <MarkEmailRead className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div 
          className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 dark:hover:scrollbar-thumb-gray-500 relative"
          style={{ 
            scrollBehavior: 'smooth',
            maxHeight: 'calc(80vh - 200px)',
            minHeight: '200px'
          }}
          onScroll={(e) => {
            const target = e.target as HTMLDivElement;
            const isScrollable = target.scrollHeight > target.clientHeight;
            const isAtTop = target.scrollTop === 0;
            const isAtBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 1;
            
            // Add scroll indicators
            if (isScrollable) {
              if (!isAtTop) {
                target.classList.add('scroll-indicator-top');
              } else {
                target.classList.remove('scroll-indicator-top');
              }
              if (!isAtBottom) {
                target.classList.add('scroll-indicator-bottom');
              } else {
                target.classList.remove('scroll-indicator-bottom');
              }
            }
          }}
        >
          {isLoading ? (
            <LoadingSkeleton type="cards" rows={5} />
          ) : notifications && notifications.length > 0 ? (
            <div className="p-4 space-y-3">
              {notifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={`transition-colors ${
                    notification.read_status 
                      ? 'bg-gray-50 dark:bg-gray-800' 
                      : 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700'
                  }`}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">
                        {getTypeIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {notification.title}
                          </h4>
                          <Badge className={`text-xs ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {notification.message}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatTimeAgo(notification.created_at)}
                          </span>
                          
                          {!notification.read_status && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMarkAsRead(notification.id)}
                              disabled={markAsRead.isPending}
                              className="h-6 w-6 p-0 text-green-600 hover:text-green-700"
                              title="Mark as read"
                            >
                              <Check className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <Notifications className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No notifications
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                You're all caught up!
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications && notifications.length > 10 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => setShowAll(!showAll)}
              className="w-full border-gray-200 dark:border-gray-700"
            >
              {showAll ? 'Show Less' : `Show ${notifications.length - 10} More`}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
