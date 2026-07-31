"use client";

import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import { People, TrendingUp, LocationOn } from "@mui/icons-material";
import { CustomerAnalytics } from "@/types/database";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CustomerChartProps {
  data?: CustomerAnalytics[];
}

export default function CustomerChart({ data }: CustomerChartProps) {
  // Transform analytics data into chart format or use default mock data
  const chartData = data && data.length > 0 ? {
    labels: ["Active", "New This Month", "Residential", "Commercial"],
    datasets: [
      {
        data: [
          data.filter(c => c.customers?.status === 'active').length,
          data.filter(c => {
            const createdThisMonth = new Date(c.created_at).getMonth() === new Date().getMonth();
            return createdThisMonth;
          }).length,
          data.filter(c => c.customers?.customer_type === 'residential').length,
          data.filter(c => c.customers?.customer_type === 'commercial').length
        ],
        backgroundColor: [
          "rgb(34, 197, 94)",   // Green
          "rgb(59, 130, 246)",  // Blue
          "rgb(239, 68, 68)",   // Red
          "rgb(168, 85, 247)"   // Purple
        ],
        borderColor: [
          "rgb(34, 197, 94)",
          "rgb(59, 130, 246)", 
          "rgb(239, 68, 68)",
          "rgb(168, 85, 247)"
        ],
        borderWidth: 2,
        hoverOffset: 8,
      }
    ]
  } : {
    labels: ["New Customers", "Returning", "Inactive", "Prospects"],
    datasets: [
      {
        data: [45, 32, 18, 25],
        backgroundColor: [
          "rgb(34, 197, 94)",   // Green
          "rgb(59, 130, 246)",  // Blue
          "rgb(239, 68, 68)",   // Red
          "rgb(168, 85, 247)"   // Purple
        ],
        borderColor: [
          "rgb(34, 197, 94)",
          "rgb(59, 130, 246)",
          "rgb(239, 68, 68)",
          "rgb(168, 85, 247)"
        ],
        borderWidth: 2,
        hoverOffset: 8,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: "circle",
          color: "rgb(156, 163, 175)",
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: "rgba(17, 24, 39, 0.95)",
        titleColor: "rgb(156, 163, 175)",
        bodyColor: "rgb(243, 244, 246)",
        borderColor: "rgba(75, 85, 99, 0.2)",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${context.parsed} (${percentage}%)`;
          }
        }
      }
    }
  };

  const totalCustomers = chartData.datasets[0].data.reduce((a, b) => a + b, 0);
  const newCustomerRate = ((chartData.datasets[0].data[0] / totalCustomers) * 100).toFixed(1);

  return (
    <div className="h-full">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Customer Distribution</h3>
        <div className="flex items-center space-x-2">
          <People className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500 dark:text-gray-400">Total: {totalCustomers}</span>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded-lg mx-auto mb-1">
            <TrendingUp className="w-3 h-3 text-green-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {newCustomerRate}%
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">New</p>
        </div>
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-blue-100 dark:bg-blue-900/20 rounded-lg mx-auto mb-1">
            <LocationOn className="w-3 h-3 text-blue-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {chartData.datasets[0].data[1]}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Returning</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-48 flex items-center justify-center">
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
}

