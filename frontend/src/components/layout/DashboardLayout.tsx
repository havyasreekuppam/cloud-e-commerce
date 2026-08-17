import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { NavLink } from 'react-router-dom';
import {
  HiHome, HiShoppingBag, HiShoppingCart, HiClipboardList,
  HiHeart, HiUser, HiUsers, HiCube, HiChartBar, HiCog, HiDatabase, HiX,
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const customerNav = [
    { label: 'Dashboard', path: '/dashboard', icon: <HiHome className="w-5 h-5" /> },
    { label: 'Products', path: '/products', icon: <HiShoppingBag className="w-5 h-5" /> },
    { label: 'Cart', path: '/cart', icon: <HiShoppingCart className="w-5 h-5" /> },
    { label: 'Orders', path: '/orders', icon: <HiClipboardList className="w-5 h-5" /> },
    { label: 'Wishlist', path: '/wishlist', icon: <HiHeart className="w-5 h-5" /> },
    { label: 'Profile', path: '/profile', icon: <HiUser className="w-5 h-5" /> },
  ];

  const adminNav = [
    { label: 'Dashboard', path: '/admin', icon: <HiHome className="w-5 h-5" /> },
    { label: 'Users', path: '/admin/users', icon: <HiUsers className="w-5 h-5" /> },
    { label: 'Products', path: '/admin/products', icon: <HiCube className="w-5 h-5" /> },
    { label: 'Orders', path: '/admin/orders', icon: <HiClipboardList className="w-5 h-5" /> },
    { label: 'Inventory', path: '/admin/inventory', icon: <HiDatabase className="w-5 h-5" /> },
    { label: 'Analytics', path: '/admin/analytics', icon: <HiChartBar className="w-5 h-5" /> },
    { label: 'Settings', path: '/admin/settings', icon: <HiCog className="w-5 h-5" /> },
  ];

  const navItems = user?.role === 'admin' ? adminNav : customerNav;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      <Sidebar />

      {/* Mobile sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50">
            <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
              <span className="text-xl font-bold text-gray-900 dark:text-white">CloudShop</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-gray-600">
                <HiX className="w-5 h-5" />
              </button>
            </div>
            <nav className="py-4 px-2">
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/admin' || item.path === '/dashboard'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`
                      }
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
