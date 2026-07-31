"use client";

import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";
import { TrendingUp, CalendarToday, AttachMoney } from "@mui/icons-material";
import { formatCurrency, getCurrencySymbol } from "@/lib/currency";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface RevenueChartProps {
  data?: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      borderColor: string;
      backgroundColor: string;
      borderWidth: number;
      fill: boolean;
      tension: number;
      pointBackgroundColor: string;
      pointBorderColor: string;
      pointBorderWidth: number;
      pointRadius: number;
      pointHoverRadius: number;
    }[];
  };
  currency?: string;
}

export default function RevenueChart({ data, currency = 'SLE' }: RevenueChartProps) {
  // Default data if none provided
  const chartData = data || {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    datasets: [
      {
        label: "Revenue",
        data: [12500, 18900, 15600, 22100, 19800, 24500, 28900, 26700, 31200, 29800, 35600, 38900],
        borderColor: "rgb(249, 115, 22)",
        backgroundColor: "rgba(249, 115, 22, 0.1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgb(249, 115, 22)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }
    ]
  };

  // Ensure chartData is always defined and has the required structure
  if (!chartData || !chartData.datasets || !chartData.datasets[0] || !chartData.datasets[0].data) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-lg font-medium">No revenue data available</p>
          <p className="text-sm">Revenue chart will appear here when data is loaded</p>
        </div>
      </div>
    );
  }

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
        displayColors: false,
        callbacks: {
          label: function(context: any) {
            return `Revenue: ${formatCurrency(context.parsed.y, currency)}`;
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
            size: 12
          }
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
          callback: function(value: any) {
            const symbol = getCurrencySymbol(currency);
            return `${symbol}${(value / 1000).toFixed(0)}k`;
          }
        }
      }
    },
    interaction: {
      intersect: false,
      mode: "index" as const
    }
  };

  const totalRevenue = chartData.datasets[0].data.reduce((a, b) => a + b, 0);
  const monthlyAverage = totalRevenue / 12;
  const growthRate = ((chartData.datasets[0].data[11] - chartData.datasets[0].data[0]) / chartData.datasets[0].data[0] * 100).toFixed(1);

  return (
    <div className="h-full">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Revenue Overview</h3>
        <div className="flex items-center space-x-2">
          <CalendarToday className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500 dark:text-gray-400">12 months</span>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-orange-100 dark:bg-orange-900/20 rounded-lg mx-auto mb-1">
            <AttachMoney className="w-3 h-3 text-orange-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {formatCurrency(totalRevenue / 1000, currency)}k
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
        </div>
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-blue-100 dark:bg-blue-900/20 rounded-lg mx-auto mb-1">
            <TrendingUp className="w-3 h-3 text-blue-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {formatCurrency(monthlyAverage / 1000, currency)}k
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Avg</p>
        </div>
        <div className="text-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded-lg mx-auto mb-1">
            <TrendingUp className="w-3 h-3 text-green-600" />
          </div>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            +{growthRate}%
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Growth</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-48">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}

