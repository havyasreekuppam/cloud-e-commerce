import React, { useState } from 'react';
import { HiEye, HiDownload, HiX, HiTruck } from 'react-icons/hi';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

interface MockOrder {
  id: string;
  orderNumber: string;
  date: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  status: string;
  paymentStatus: string;
  trackingNumber?: string;
}

const mockOrders: MockOrder[] = [
  { id: '1', orderNumber: 'ORD-2024-001', date: '2024-01-15', items: [{ name: 'Wireless Headphones', quantity: 1, price: 299.99 }, { name: 'USB-C Hub', quantity: 1, price: 54.99 }], total: 354.98, status: 'delivered', paymentStatus: 'paid', trackingNumber: 'TRK-123456' },
  { id: '2', orderNumber: 'ORD-2024-002', date: '2024-01-20', items: [{ name: 'Mechanical Keyboard', quantity: 1, price: 159.99 }], total: 159.99, status: 'shipped', paymentStatus: 'paid', trackingNumber: 'TRK-789012' },
  { id: '3', orderNumber: 'ORD-2024-003', date: '2024-01-25', items: [{ name: 'Smart Watch Pro', quantity: 1, price: 399.99 }], total: 399.99, status: 'processing', paymentStatus: 'paid' },
  { id: '4', orderNumber: 'ORD-2024-004', date: '2024-02-01', items: [{ name: 'Office Chair', quantity: 1, price: 449.99 }, { name: 'Desk Lamp', quantity: 2, price: 49.99 }], total: 549.97, status: 'pending', paymentStatus: 'pending' },
  { id: '5', orderNumber: 'ORD-2024-005', date: '2024-02-05', items: [{ name: 'Portable SSD', quantity: 1, price: 179.99 }], total: 179.99, status: 'cancelled', paymentStatus: 'refunded' },
];

const Orders: React.FC = () => {
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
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

  const filteredOrders = filterStatus === 'all'
    ? mockOrders
    : mockOrders.filter(o => o.status === filterStatus);

  const handleCancel = (orderId: string) => {
    toast.success('Order cancelled successfully');
  };

  const handleDownloadInvoice = (orderId: string) => {
    toast.success('Invoice downloaded');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">My Orders</h1>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="space-y-3">
        {filteredOrders.map((order) => (
          <Card key={order.id}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-medium text-gray-900 dark:text-white">{order.orderNumber}</span>
                  <Badge variant={statusVariant(order.status) as any}>{order.status}</Badge>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {order.date} &middot; {order.items.length} item{order.items.length > 1 ? 's' : ''} &middot; ${order.total.toFixed(2)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {order.trackingNumber && (
                  <Button variant="ghost" size="sm" icon={<HiTruck className="w-4 h-4" />} onClick={() => toast.success(`Tracking: ${order.trackingNumber}`)}>
                    Track
                  </Button>
                )}
                <Button variant="ghost" size="sm" icon={<HiEye className="w-4 h-4" />} onClick={() => setSelectedOrder(order)}>
                  View
                </Button>
                {(order.status === 'pending' || order.status === 'processing') && (
                  <Button variant="ghost" size="sm" icon={<HiX className="w-4 h-4" />} onClick={() => handleCancel(order.id)}>
                    Cancel
                  </Button>
                )}
                {order.status === 'delivered' && (
                  <Button variant="ghost" size="sm" icon={<HiDownload className="w-4 h-4" />} onClick={() => handleDownloadInvoice(order.id)}>
                    Invoice
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">No orders found.</p>
        </div>
      )}

      <Pagination currentPage={currentPage} totalPages={3} onPageChange={setCurrentPage} />

      {/* Order Details Modal */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Order Details" size="lg">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-900 dark:text-white">{selectedOrder.orderNumber}</span>
              <Badge variant={statusVariant(selectedOrder.status) as any}>{selectedOrder.status}</Badge>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Items</h4>
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="flex justify-between py-2 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{item.name} x{item.quantity}</span>
                  <span className="text-gray-900 dark:text-white">${item.price.toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2 flex justify-between font-medium">
                <span className="text-gray-900 dark:text-white">Total</span>
                <span className="text-gray-900 dark:text-white">${selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>
            {selectedOrder.trackingNumber && (
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-md p-3">
                <p className="text-sm text-gray-500">Tracking Number: <span className="font-medium text-gray-900 dark:text-white">{selectedOrder.trackingNumber}</span></p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Orders;
