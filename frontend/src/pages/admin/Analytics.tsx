import React, { useState } from 'react';
import { HiTrendingUp, HiTrendingDown, HiCurrencyDollar, HiShoppingCart, HiUsers } from 'react-icons/hi';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../../components/common/Card';

const revenueData = [
  { name: 'Jan', revenue: 18500, orders: 145 },
  { name: 'Feb', revenue: 22300, orders: 178 },
  { name: 'Mar', revenue: 31200, orders: 243 },
  { name: 'Apr', revenue: 28100, orders: 215 },
  { name: 'May', revenue: 35600, orders: 289 },
  { name: 'Jun', revenue: 42100, orders: 334 },
  { name: 'Jul', revenue: 38900, orders: 298 },
  { name: 'Aug', revenue: 45200, orders: 367 },
  { name: 'Sep', revenue: 41800, orders: 342 },
  { name: 'Oct', revenue: 48500, orders: 389 },
  { name: 'Nov', revenue: 52300, orders: 425 },
  { name: 'Dec', revenue: 58100, orders: 467 },
];

const customerData = [
  { name: 'Jan', newCustomers: 45, returning: 120 },
  { name: 'Feb', newCustomers: 52, returning: 135 },
  { name: 'Mar', newCustomers: 78, returning: 165 },
  { name: 'Apr', newCustomers: 63, returning: 148 },
  { name: 'May', newCustomers: 89, returning: 195 },
  { name: 'Jun', newCustomers: 95, returning: 220 },
];

const dailyOrders = [
  { name: 'Mon', orders: 42 }, { name: 'Tue', orders: 58 }, { name: 'Wed', orders: 45 },
  { name: 'Thu', orders: 67 }, { name: 'Fri', orders: 78 }, { name: 'Sat', orders: 62 }, { name: 'Sun', orders: 38 },
];

const Analytics: React.FC = () => {
  const [period, setPeriod] = useState('year');

  const stats = [
    { label: 'Total Revenue', value: '$462,100', change: '+18.2%', up: true, icon: <HiCurrencyDollar className="w-5 h-5" /> },
    { label: 'Total Orders', value: '3,692', change: '+12.5%', up: true, icon: <HiShoppingCart className="w-5 h-5" /> },
    { label: 'Total Customers', value: '2,451', change: '+8.3%', up: true, icon: <HiUsers className="w-5 h-5" /> },
    { label: 'Avg Order Value', value: '$125.17', change: '-2.1%', up: false, icon: <HiCurrencyDollar className="w-5 h-5" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Analytics</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</span>
              <div className="text-gray-400">{stat.icon}</div>
            </div>
            <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stat.value}</p>
            <div className="flex items-center gap-1 mt-1">
              {stat.up ? <HiTrendingUp className="w-4 h-4 text-green-500" /> : <HiTrendingDown className="w-4 h-4 text-red-500" />}
              <span className={`text-sm ${stat.up ? 'text-green-600' : 'text-red-600'}`}>{stat.change}</span>
              <span className="text-xs text-gray-400">vs last period</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Revenue Chart */}
      <Card>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Revenue Overview</h3>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={revenueData}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
            <YAxis stroke="#6B7280" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }}
              formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
            />
            <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2} fill="url(#colorRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Orders */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Orders This Week</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyOrders}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }} />
              <Bar dataKey="orders" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Customers */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Customer Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={customerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }} />
              <Line type="monotone" dataKey="newCustomers" stroke="#2563EB" strokeWidth={2} dot={false} name="New" />
              <Line type="monotone" dataKey="returning" stroke="#60A5FA" strokeWidth={2} dot={false} name="Returning" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Top Selling Products</h3>
        <div className="space-y-3">
          {[
            { name: 'Wireless Headphones', sales: 256, revenue: 76742, percentage: 85 },
            { name: 'Ultra-Wide Monitor', sales: 189, revenue: 113399, percentage: 72 },
            { name: 'Smart Watch Pro', sales: 178, revenue: 71198, percentage: 65 },
            { name: 'Portable SSD 2TB', sales: 234, revenue: 42118, percentage: 58 },
            { name: 'Mechanical Keyboard', sales: 145, revenue: 23199, percentage: 45 },
          ].map((product, i) => (
            <div key={i} className="flex items-center gap-4">
              <span className="text-sm text-gray-500 w-4">{i + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</span>
                  <span className="text-sm text-gray-500">{product.sales} sold</span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${product.percentage}%` }} />
                </div>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white w-24 text-right">${product.revenue.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Analytics;
