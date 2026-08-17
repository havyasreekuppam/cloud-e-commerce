import React, { useState } from 'react';
import { HiSearch, HiEye, HiX, HiRefresh } from 'react-icons/hi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

interface MockOrder {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  items: number;
  total: number;
  status: string;
  paymentStatus: string;
  date: string;
}

const mockOrders: MockOrder[] = [
  { id: '1', orderNumber: 'ORD-2024-001', customer: 'John Doe', email: 'john@example.com', items: 3, total: 354.98, status: 'processing', paymentStatus: 'paid', date: '2024-02-01' },
  { id: '2', orderNumber: 'ORD-2024-002', customer: 'Sarah Miller', email: 'sarah@example.com', items: 2, total: 159.99, status: 'shipped', paymentStatus: 'paid', date: '2024-02-01' },
  { id: '3', orderNumber: 'ORD-2024-003', customer: 'Mike Chen', email: 'mike@example.com', items: 1, total: 449.99, status: 'delivered', paymentStatus: 'paid', date: '2024-01-31' },
  { id: '4', orderNumber: 'ORD-2024-004', customer: 'Emily Davis', email: 'emily@example.com', items: 4, total: 89.99, status: 'pending', paymentStatus: 'pending', date: '2024-01-31' },
  { id: '5', orderNumber: 'ORD-2024-005', customer: 'Alex Johnson', email: 'alex@example.com', items: 1, total: 599.99, status: 'cancelled', paymentStatus: 'refunded', date: '2024-01-30' },
  { id: '6', orderNumber: 'ORD-2024-006', customer: 'Lisa Wang', email: 'lisa@example.com', items: 2, total: 239.98, status: 'processing', paymentStatus: 'paid', date: '2024-01-30' },
  { id: '7', orderNumber: 'ORD-2024-007', customer: 'David Brown', email: 'david@example.com', items: 3, total: 719.97, status: 'shipped', paymentStatus: 'paid', date: '2024-01-29' },
];

const AdminOrders: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const statusVariant = (status: string) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'shipped': return 'info';
      case 'processing': return 'warning';
      case 'pending': return 'default';
      case 'cancelled': case 'refunded': return 'danger';
      default: return 'default';
    }
  };

  const filteredOrders = mockOrders.filter(o => {
    if (search && !o.orderNumber.toLowerCase().includes(search.toLowerCase()) && !o.customer.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus !== 'all' && o.status !== filterStatus) return false;
    return true;
  });

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    toast.success(`Order status updated to ${newStatus}`);
  };

  const handleRefund = (orderId: string) => {
    toast.success('Refund initiated');
  };

  const handleCancel = (orderId: string) => {
    toast.success('Order cancelled');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Orders</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders..."
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Order</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Items</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Payment</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="text-right py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">{order.orderNumber}</td>
                  <td className="py-3 px-6">
                    <div>
                      <p className="text-sm text-gray-900 dark:text-white">{order.customer}</p>
                      <p className="text-xs text-gray-500">{order.email}</p>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">{order.items}</td>
                  <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">${order.total.toFixed(2)}</td>
                  <td className="py-3 px-6"><Badge variant={statusVariant(order.status) as any}>{order.status}</Badge></td>
                  <td className="py-3 px-6"><Badge variant={statusVariant(order.paymentStatus) as any}>{order.paymentStatus}</Badge></td>
                  <td className="py-3 px-6 text-sm text-gray-500">{order.date}</td>
                  <td className="py-3 px-6">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setSelectedOrder(order)} className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                        <HiEye className="w-4 h-4" />
                      </button>
                      {order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <button onClick={() => handleCancel(order.id)} className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                          <HiX className="w-4 h-4" />
                        </button>
                      )}
                      {order.paymentStatus === 'paid' && order.status !== 'refunded' && (
                        <button onClick={() => handleRefund(order.id)} className="p-1.5 rounded text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20">
                          <HiRefresh className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Pagination currentPage={currentPage} totalPages={5} onPageChange={setCurrentPage} />

      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Order Details" size="lg">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-xs text-gray-500">Order Number</p><p className="text-sm font-medium text-gray-900 dark:text-white">{selectedOrder.orderNumber}</p></div>
              <div><p className="text-xs text-gray-500">Customer</p><p className="text-sm font-medium text-gray-900 dark:text-white">{selectedOrder.customer}</p></div>
              <div><p className="text-xs text-gray-500">Total</p><p className="text-sm font-medium text-gray-900 dark:text-white">${selectedOrder.total.toFixed(2)}</p></div>
              <div><p className="text-xs text-gray-500">Date</p><p className="text-sm font-medium text-gray-900 dark:text-white">{selectedOrder.date}</p></div>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">Update Status</p>
              <div className="flex gap-2 flex-wrap">
                {['pending', 'processing', 'shipped', 'delivered'].map(status => (
                  <button
                    key={status}
                    onClick={() => { handleUpdateStatus(selectedOrder.id, status); setSelectedOrder(null); }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                      selectedOrder.status === status
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                        : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminOrders;
