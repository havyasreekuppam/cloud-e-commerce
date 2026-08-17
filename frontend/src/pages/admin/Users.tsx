import React, { useState } from 'react';
import { HiSearch, HiPencil, HiTrash, HiBan, HiEye, HiPlus } from 'react-icons/hi';
import { User } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const mockUsers: (User & { orders: number })[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'customer', status: 'active', createdAt: '2024-01-01', orders: 12 },
  { id: '2', name: 'Sarah Miller', email: 'sarah@example.com', role: 'customer', status: 'active', createdAt: '2024-01-05', orders: 8 },
  { id: '3', name: 'Mike Chen', email: 'mike@example.com', role: 'customer', status: 'suspended', createdAt: '2024-01-10', orders: 3 },
  { id: '4', name: 'Emily Davis', email: 'emily@example.com', role: 'admin', status: 'active', createdAt: '2024-01-12', orders: 0 },
  { id: '5', name: 'Alex Johnson', email: 'alex@example.com', role: 'customer', status: 'active', createdAt: '2024-01-15', orders: 15 },
  { id: '6', name: 'Lisa Wang', email: 'lisa@example.com', role: 'customer', status: 'inactive', createdAt: '2024-01-18', orders: 1 },
  { id: '7', name: 'David Brown', email: 'david@example.com', role: 'customer', status: 'active', createdAt: '2024-01-20', orders: 6 },
  { id: '8', name: 'Rachel Green', email: 'rachel@example.com', role: 'customer', status: 'active', createdAt: '2024-01-22', orders: 9 },
];

const AdminUsers: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<(User & { orders: number }) | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredUsers = mockUsers.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const statusVariant = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'suspended': return 'danger';
      case 'inactive': return 'default';
      default: return 'default';
    }
  };

  const handleSuspend = (userId: string) => {
    toast.success('User suspended');
  };

  const handleDelete = (userId: string) => {
    toast.success('User deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Users</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
            />
          </div>
        </div>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Role</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Orders</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase">Joined</th>
                <th className="text-right py-3 px-6 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{user.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-6"><Badge variant={user.role === 'admin' ? 'info' : 'default'}>{user.role}</Badge></td>
                  <td className="py-3 px-6"><Badge variant={statusVariant(user.status) as any}>{user.status}</Badge></td>
                  <td className="py-3 px-6 text-sm text-gray-900 dark:text-white">{user.orders}</td>
                  <td className="py-3 px-6 text-sm text-gray-500">{user.createdAt}</td>
                  <td className="py-3 px-6">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setSelectedUser(user); setShowModal(true); }} className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                        <HiEye className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20">
                        <HiPencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleSuspend(user.id)} className="p-1.5 rounded text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20">
                        <HiBan className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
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

      <Pagination currentPage={currentPage} totalPages={5} onPageChange={setCurrentPage} />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="User Details" size="md">
        {selectedUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                <span className="text-xl font-medium text-gray-600 dark:text-gray-300">{selectedUser.name.charAt(0)}</span>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">{selectedUser.name}</h3>
                <p className="text-sm text-gray-500">{selectedUser.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div><p className="text-xs text-gray-500">Role</p><p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{selectedUser.role}</p></div>
              <div><p className="text-xs text-gray-500">Status</p><p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{selectedUser.status}</p></div>
              <div><p className="text-xs text-gray-500">Total Orders</p><p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.orders}</p></div>
              <div><p className="text-xs text-gray-500">Joined</p><p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.createdAt}</p></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsers;
