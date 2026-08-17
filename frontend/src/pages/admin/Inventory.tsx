import React, { useState } from 'react';
import { HiSearch, HiExclamation } from 'react-icons/hi';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  reserved: number;
  available: number;
  reorderPoint: number;
  lastRestocked: string;
}

const mockInventory: InventoryItem[] = [
  { id: '1', name: 'Wireless Headphones', sku: 'WH-1000', category: 'Electronics', stock: 45, reserved: 5, available: 40, reorderPoint: 20, lastRestocked: '2024-01-20' },
  { id: '2', name: 'Mechanical Keyboard', sku: 'KB-2000', category: 'Electronics', stock: 78, reserved: 12, available: 66, reorderPoint: 30, lastRestocked: '2024-01-18' },
  { id: '3', name: 'Ultra-Wide Monitor', sku: 'MW-3400', category: 'Electronics', stock: 12, reserved: 3, available: 9, reorderPoint: 15, lastRestocked: '2024-01-15' },
  { id: '4', name: 'Office Chair', sku: 'CH-4000', category: 'Furniture', stock: 30, reserved: 8, available: 22, reorderPoint: 10, lastRestocked: '2024-01-22' },
  { id: '5', name: 'Smart Watch Pro', sku: 'SW-5000', category: 'Wearables', stock: 8, reserved: 2, available: 6, reorderPoint: 20, lastRestocked: '2024-01-10' },
  { id: '6', name: 'Portable SSD 2TB', sku: 'SSD-2000', category: 'Storage', stock: 120, reserved: 15, available: 105, reorderPoint: 50, lastRestocked: '2024-01-25' },
  { id: '7', name: 'Wireless Charging Pad', sku: 'WC-100', category: 'Accessories', stock: 200, reserved: 20, available: 180, reorderPoint: 50, lastRestocked: '2024-01-28' },
  { id: '8', name: 'Laptop Stand', sku: 'LS-300', category: 'Accessories', stock: 5, reserved: 1, available: 4, reorderPoint: 25, lastRestocked: '2024-01-05' },
  { id: '9', name: 'Bluetooth Speaker', sku: 'BS-500', category: 'Audio', stock: 65, reserved: 7, available: 58, reorderPoint: 20, lastRestocked: '2024-01-19' },
  { id: '10', name: 'USB-C Hub', sku: 'HB-700', category: 'Accessories', stock: 150, reserved: 10, available: 140, reorderPoint: 40, lastRestocked: '2024-01-21' },
];

const Inventory: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredItems = mockInventory.filter(item => {
    if (search && !item.name.toLowerCase().includes(search.toLowerCase()) && !item.sku.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'low') return item.stock <= item.reorderPoint;
    if (filter === 'out') return item.available <= 0;
    return true;
  });

  const lowStockCount = mockInventory.filter(i => i.stock <= i.reorderPoint).length;

  const getStockStatus = (item: InventoryItem) => {
    if (item.available <= 0) return { label: 'Out of Stock', variant: 'danger' as const };
    if (item.stock <= item.reorderPoint) return { label: 'Low Stock', variant: 'warning' as const };
    return { label: 'In Stock', variant: 'success' as const };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Inventory</h1>
          {lowStockCount > 0 && (
            <p className="text-sm text-orange-600 mt-1 flex items-center gap-1">
              <HiExclamation className="w-4 h-4" /> {lowStockCount} items need restocking
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory..."
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Items</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Products</p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{mockInventory.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">Low Stock Items</p>
          <p className="text-2xl font-semibold text-orange-600 mt-1">{lowStockCount}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Units</p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">{mockInventory.reduce((s, i) => s + i.stock, 0)}</p>
        </Card>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">SKU</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Reserved</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Available</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Last Restocked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredItems.map((item) => {
                const status = getStockStatus(item);
                return (
                  <tr key={item.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 ${item.stock <= item.reorderPoint ? 'bg-orange-50/50 dark:bg-orange-900/5' : ''}`}>
                    <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">{item.name}</td>
                    <td className="py-3 px-6 text-sm text-gray-500 font-mono">{item.sku}</td>
                    <td className="py-3 px-6 text-sm text-gray-500">{item.category}</td>
                    <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">{item.stock}</td>
                    <td className="py-3 px-6 text-sm text-gray-500">{item.reserved}</td>
                    <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">{item.available}</td>
                    <td className="py-3 px-6"><Badge variant={status.variant}>{status.label}</Badge></td>
                    <td className="py-3 px-6 text-sm text-gray-500">{item.lastRestocked}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Pagination currentPage={currentPage} totalPages={3} onPageChange={setCurrentPage} />
    </div>
  );
};

export default Inventory;
