"use client";

import { useState } from "react";
import { 
  ShoppingCart, 
  Person, 
  Inventory, 
  AttachMoney, 
  Build, 
  Notifications
} from "@mui/icons-material";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRecentActivity } from "@/hooks/useNotifications";
import LoadingSkeleton from "./LoadingSkeleton";

export default function RecentActivityFeed() {
  const [showAll, setShowAll] = useState(false);
  const { data: activities, isLoading } = useRecentActivity(showAll ? 50 : 10);

  if (isLoading) return <LoadingSkeleton type="cards" rows={5} />;
  
  // if (error) return (
  //   <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
  //     <CardContent className="p-6">
  //       <div className="text-center text-red-600">
  //         Error loading activities: {error.message}
  //       </div>
  //     </CardContent>
  //   </Card>
  // );

  if (!activities || activities.length === 0) {
    return (
      <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <CardContent className="p-6">
          <div className="text-center text-gray-500 dark:text-gray-400">
            No recent activities
          </div>
        </CardContent>
      </Card>
    );
  }

  const getActivityIcon = (action: string) => {
    if (action.includes('order')) return <ShoppingCart className="w-4 h-4" />;
    if (action.includes('customer')) return <Person className="w-4 h-4" />;
    if (action.includes('product')) return <Inventory className="w-4 h-4" />;
    if (action.includes('payment')) return <AttachMoney className="w-4 h-4" />;
    if (action.includes('maintenance')) return <Build className="w-4 h-4" />;
    return <Notifications className="w-4 h-4" />;
  };

  const getActivityColor = (action: string) => {
    if (action.includes('order_created') || action.includes('payment_received')) {
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
    }
    if (action.includes('order_updated') || action.includes('product_updated')) {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
    }
    if (action.includes('order_cancelled')) {
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    }
    if (action.includes('customer_registered') || action.includes('product_added')) {
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
    }
    if (action.includes('maintenance_scheduled')) {
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
  };

  const getActivityTitle = (action: string) => {
    if (action.includes('order_created')) return 'Order Created';
    if (action.includes('order_updated')) return 'Order Updated';
    if (action.includes('order_cancelled')) return 'Order Cancelled';
    if (action.includes('customer_registered')) return 'Customer Registered';
    if (action.includes('product_added')) return 'Product Added';
    if (action.includes('product_updated')) return 'Product Updated';
    if (action.includes('payment_received')) return 'Payment Received';
    if (action.includes('maintenance_scheduled')) return 'Maintenance Scheduled';
    return 'Activity';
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

  const displayedActivities = showAll ? activities : activities.slice(0, 10);

  return (
    <Card className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Recent Activity
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="text-sm text-orange-600 hover:text-orange-700"
          >
            {showAll ? 'Show Less' : 'Show All'}
          </Button>
      </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedActivities.map((activity, index) => (
            <div key={activity.id || index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getActivityColor(activity.action || 'unknown')}`}>
                {getActivityIcon(activity.action || 'unknown')}
              </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {getActivityTitle(activity.action || 'unknown')}
                  </h4>
                  <Badge className={`text-xs ${getActivityColor(activity.action || 'unknown')}`}>
                    {activity.action ? activity.action.replace('_', ' ') : 'Unknown'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {activity.action || 'No action details available'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {activity.created_at ? formatTimeAgo(activity.created_at) : 'Unknown time'}
                </p>
            </div>
          </div>
        ))}
      </div>
      
        {activities.length > 10 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => setShowAll(!showAll)}
              className="w-full border-gray-200 dark:border-gray-700"
            >
              {showAll ? 'Show Less' : `Show ${activities.length - 10} More Activities`}
            </Button>
      </div>
        )}
      </CardContent>
    </Card>
  );
}
