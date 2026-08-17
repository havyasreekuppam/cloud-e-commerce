import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiShoppingBag, HiClock, HiHeart, HiShoppingCart } from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';

const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const stats = [
    { label: 'Total Orders', value: '12', icon: <HiShoppingBag className="w-5 h-5" />, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Pending', value: '3', icon: <HiClock className="w-5 h-5" />, color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' },
    { label: 'Wishlist', value: '7', icon: <HiHeart className="w-5 h-5" />, color: 'text-pink-600 bg-pink-100 dark:bg-pink-900/30' },
    { label: 'Cart Items', value: String(totalItems), icon: <HiShoppingCart className="w-5 h-5" />, color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
  ];

  const recentOrders = [
    { id: '1', orderNumber: 'ORD-2024-001', date: '2024-01-15', total: 299.99, status: 'delivered' as const, items: 3 },
    { id: '2', orderNumber: 'ORD-2024-002', date: '2024-01-20', total: 149.50, status: 'shipped' as const, items: 2 },
    { id: '3', orderNumber: 'ORD-2024-003', date: '2024-01-25', total: 79.99, status: 'processing' as const, items: 1 },
    { id: '4', orderNumber: 'ORD-2024-004', date: '2024-02-01', total: 459.00, status: 'pending' as const, items: 4 },
    { id: '5', orderNumber: 'ORD-2024-005', date: '2024-02-05', total: 34.99, status: 'cancelled' as const, items: 1 },
  ];

  const statusVariant = (status: string) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'shipped': return 'info';
      case 'processing': return 'warning';
      case 'pending': return 'default';
      case 'cancelled': return 'danger';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Here's what's happening with your orders.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                {stat.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">Recent Orders</h2>
          <button onClick={() => navigate('/orders')} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Order</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Items</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer" onClick={() => navigate('/orders')}>
                  <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">{order.orderNumber}</td>
                  <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">{order.date}</td>
                  <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">{order.items} items</td>
                  <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">${order.total.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={statusVariant(order.status) as any}>{order.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default CustomerDashboard;
