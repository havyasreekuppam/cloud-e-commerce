import React, { useState } from 'react';
import { HiSearch, HiPencil, HiTrash, HiPlus, HiUpload, HiDownload } from 'react-icons/hi';
import { Product } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const mockProducts: Product[] = [
  { id: '1', name: 'Wireless Headphones', description: '', price: 299.99, category: 'Electronics', brand: 'AudioTech', images: [], rating: 4.8, reviewCount: 256, stock: 45, sku: 'WH-1000', specifications: {}, createdAt: '2024-01-01', isActive: true },
  { id: '2', name: 'Mechanical Keyboard', description: '', price: 159.99, category: 'Electronics', brand: 'KeyMaster', images: [], rating: 4.6, reviewCount: 189, stock: 78, sku: 'KB-2000', specifications: {}, createdAt: '2024-01-02', isActive: true },
  { id: '3', name: 'Ultra-Wide Monitor', description: '', price: 599.99, category: 'Electronics', brand: 'ViewPro', images: [], rating: 4.9, reviewCount: 312, stock: 12, sku: 'MW-3400', specifications: {}, createdAt: '2024-01-03', isActive: true },
  { id: '4', name: 'Office Chair', description: '', price: 449.99, category: 'Furniture', brand: 'ComfortPlus', images: [], rating: 4.5, reviewCount: 145, stock: 30, sku: 'CH-4000', specifications: {}, createdAt: '2024-01-04', isActive: true },
  { id: '5', name: 'Smart Watch Pro', description: '', price: 399.99, category: 'Wearables', brand: 'TechWear', images: [], rating: 4.7, reviewCount: 423, stock: 56, sku: 'SW-5000', specifications: {}, createdAt: '2024-01-05', isActive: false },
  { id: '6', name: 'Portable SSD 2TB', description: '', price: 179.99, category: 'Storage', brand: 'DataFast', images: [], rating: 4.8, reviewCount: 567, stock: 120, sku: 'SSD-2000', specifications: {}, createdAt: '2024-01-06', isActive: true },
];

const AdminProducts: React.FC = () => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: '', brand: '', stock: '', sku: '' });

  const filteredProducts = mockProducts.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    toast.success('Product added successfully');
    setShowAddModal(false);
    setNewProduct({ name: '', price: '', category: '', brand: '', stock: '', sku: '' });
  };

  const handleDelete = (id: string) => {
    toast.success('Product deleted');
  };

  const handleExport = () => {
    toast.success('CSV exported successfully');
  };

  const handleImport = () => {
    toast.success('CSV imported successfully');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Products</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            />
          </div>
          <Button variant="secondary" size="sm" icon={<HiUpload className="w-4 h-4" />} onClick={handleImport}>Import</Button>
          <Button variant="secondary" size="sm" icon={<HiDownload className="w-4 h-4" />} onClick={handleExport}>Export</Button>
          <Button variant="primary" size="sm" icon={<HiPlus className="w-4 h-4" />} onClick={() => setShowAddModal(true)}>Add Product</Button>
        </div>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">SKU</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-right py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-6">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.brand}</p>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500 font-mono">{product.sku}</td>
                  <td className="py-3 px-6"><Badge>{product.category}</Badge></td>
                  <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">${product.price}</td>
                  <td className="py-3 px-6">
                    <span className={`text-sm font-medium ${product.stock < 20 ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="py-3 px-6">
                    <Badge variant={product.isActive ? 'success' : 'default'}>{product.isActive ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td className="py-3 px-6">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                        <HiPencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <HiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Pagination currentPage={currentPage} totalPages={4} onPageChange={setCurrentPage} />

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Product" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
            <Input label="SKU" value={newProduct.sku} onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })} />
            <Input label="Price" type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} />
            <Input label="Stock" type="number" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} />
            <Input label="Category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} />
            <Input label="Brand" value={newProduct.brand} onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Product</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminProducts;
