"use client";

import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import { Inventory, TrendingUp, ShoppingCart } from "@mui/icons-material";
import { ProductPerformance } from "@/types/database";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface ProductChartProps {
  data?: ProductPerformance[];
}

export default function ProductChart({ data }: ProductChartProps) {
  // Transform performance data into chart format or use default mock data
  const chartData = data && data.length > 0 ? {
    labels: data.slice(0, 6).map(p => {
      // Handle different data structures
      if (p.products?.name) {
        return p.products.name;
      }
      // If no product name, try to get it from the product_id or use a generic label
      return `Product ${p.product_id?.slice(0, 8) || 'Unknown'}`;
    }),
    datasets: [
      {
        label: "Total Sold",
        data: data.slice(0, 6).map(p => p.total_sold || 0),
        backgroundColor: [
          "rgba(34, 197, 94, 0.8)",   // Green
          "rgba(59, 130, 246, 0.8)",  // Blue
          "rgba(168, 85, 247, 0.8)",  // Purple
          "rgba(245, 158, 11, 0.8)",  // Yellow
          "rgba(239, 68, 68, 0.8)",   // Red
          "rgba(107, 114, 128, 0.8)"  // Gray
        ],
        borderColor: [
          "rgb(34, 197, 94)",
          "rgb(59, 130, 246)",
          "rgb(168, 85, 247)",
          "rgb(245, 158, 11)",
          "rgb(239, 68, 68)",
          "rgb(107, 114, 128)"
        ],
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      }
    ]
  } : {
    labels: ["Solar Panels", "Inverters", "Batteries", "Mounting", "Cables", "Accessories"],
    datasets: [
      {
        label: "Total Sold",
        data: [45, 23, 18, 67, 89, 34],
        backgroundColor: [
          "rgba(34, 197, 94, 0.8)",   // Green
          "rgba(59, 130, 246, 0.8)",  // Blue
          "rgba(168, 85, 247, 0.8)",  // Purple
          "rgba(245, 158, 11, 0.8)",  // Yellow
          "rgba(239, 68, 68, 0.8)",   // Red
          "rgba(107, 114, 128, 0.8)"  // Gray
        ],
        borderColor: [
          "rgb(34, 197, 94)",
          "rgb(59, 130, 246)",
          "rgb(168, 85, 247)",
          "rgb(245, 158, 11)",
          "rgb(239, 68, 68)",
          "rgb(107, 114, 128)"
        ],
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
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
            return `Sold: ${context.parsed.y} units`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: "rgb(156, 163, 175)",
          font: {
            size: 11
          },
          maxRotation: 45
        }
      },
      y: {
        grid: {
          color: "rgba(156, 163, 175, 0.1)",
          borderColor: "rgba(156, 163, 175, 0.1)"
        },
        ticks: {
          color: "rgb(156, 163, 175)",
          font: {
            size: 12
          },
          stepSize: 20
        }
      }
    }
  };

  const totalSold = chartData.datasets[0].data.reduce((a, b) => a + b, 0);
  const averageSold = Math.round(totalSold / chartData.datasets[0].data.length);
  const lowPerformers = chartData.datasets[0].data.filter(item => item < 25).length;

  return (
    <div className="h-full">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Product Sales Performance</h3>
        <div className="flex items-center space-x-2">
          <Inventory className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500 dark:text-gray-400">Total: {totalSold}</span>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded-lg mx-auto mb-1">
            <Inventory className="w-3 h-3 text-green-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {totalSold}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
        </div>
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-blue-100 dark:bg-blue-900/20 rounded-lg mx-auto mb-1">
            <TrendingUp className="w-3 h-3 text-blue-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {averageSold}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Avg</p>
        </div>
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-red-100 dark:bg-red-900/20 rounded-lg mx-auto mb-1">
            <ShoppingCart className="w-3 h-3 text-red-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {lowPerformers}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Low</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-48">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
