import React from 'react';
import { HiUsers, HiCube, HiCurrencyDollar, HiShoppingCart } from 'react-icons/hi';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';

const salesData = [
  { name: 'Jan', sales: 4000, revenue: 2400 },
  { name: 'Feb', sales: 3000, revenue: 1398 },
  { name: 'Mar', sales: 5000, revenue: 4800 },
  { name: 'Apr', sales: 4500, revenue: 3908 },
  { name: 'May', sales: 6000, revenue: 4800 },
  { name: 'Jun', sales: 5500, revenue: 3800 },
  { name: 'Jul', sales: 7000, revenue: 5300 },
];

const orderData = [
  { name: 'Mon', orders: 45 },
  { name: 'Tue', orders: 52 },
  { name: 'Wed', orders: 38 },
  { name: 'Thu', orders: 65 },
  { name: 'Fri', orders: 78 },
  { name: 'Sat', orders: 56 },
  { name: 'Sun', orders: 42 },
];

const categoryData = [
  { name: 'Electronics', value: 45 },
  { name: 'Furniture', value: 20 },
  { name: 'Wearables', value: 15 },
  { name: 'Accessories', value: 20 },
];

const COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD'];

const recentOrders = [
  { id: '1', customer: 'John Doe', total: 299.99, status: 'processing', date: '2024-02-01' },
  { id: '2', customer: 'Sarah Miller', total: 159.99, status: 'shipped', date: '2024-02-01' },
  { id: '3', customer: 'Mike Chen', total: 449.99, status: 'delivered', date: '2024-01-31' },
  { id: '4', customer: 'Emily Davis', total: 89.99, status: 'pending', date: '2024-01-31' },
  { id: '5', customer: 'Alex Johnson', total: 599.99, status: 'processing', date: '2024-01-30' },
];

const AdminDashboard: React.FC = () => {
  const stats = [
    { label: 'Total Users', value: '2,451', change: '+12%', icon: <HiUsers className="w-5 h-5" />, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Products', value: '1,234', change: '+5%', icon: <HiCube className="w-5 h-5" />, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
    { label: 'Revenue', value: '$84,254', change: '+18%', icon: <HiCurrencyDollar className="w-5 h-5" />, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
    { label: 'Orders', value: '856', change: '+8%', icon: <HiShoppingCart className="w-5 h-5" />, color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30' },
  ];

  const statusVariant = (status: string) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'shipped': return 'info';
      case 'processing': return 'warning';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                <p className="text-xs text-green-600 mt-1">{stat.change} from last month</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                {stat.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Sales & Revenue</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }}
              />
              <Line type="monotone" dataKey="sales" stroke="#2563EB" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="revenue" stroke="#60A5FA" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Orders This Week</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={orderData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }}
              />
              <Bar dataKey="orders" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2">
          <Card>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Recent Orders</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 px-3 text-sm text-gray-900 dark:text-white">{order.customer}</td>
                      <td className="py-3 px-3 text-sm font-medium text-gray-900 dark:text-white">${order.total}</td>
                      <td className="py-3 px-3"><Badge variant={statusVariant(order.status) as any}>{order.status}</Badge></td>
                      <td className="py-3 px-3 text-sm text-gray-500">{order.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Categories Pie */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                {categoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {categoryData.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900 dark:text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
