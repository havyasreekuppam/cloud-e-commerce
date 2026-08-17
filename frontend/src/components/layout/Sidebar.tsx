import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HiHome,
  HiShoppingBag,
  HiShoppingCart,
  HiClipboardList,
  HiHeart,
  HiUser,
  HiUsers,
  HiCube,
  HiChartBar,
  HiCog,
  HiDatabase,
  HiChevronLeft,
  HiChevronRight,
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const customerNav: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <HiHome className="w-5 h-5" /> },
    { label: 'Products', path: '/products', icon: <HiShoppingBag className="w-5 h-5" /> },
    { label: 'Cart', path: '/cart', icon: <HiShoppingCart className="w-5 h-5" /> },
    { label: 'Orders', path: '/orders', icon: <HiClipboardList className="w-5 h-5" /> },
    { label: 'Wishlist', path: '/wishlist', icon: <HiHeart className="w-5 h-5" /> },
    { label: 'Profile', path: '/profile', icon: <HiUser className="w-5 h-5" /> },
  ];

  const adminNav: NavItem[] = [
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
    <aside className={`hidden lg:flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen sticky top-0 transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className={`flex items-center h-16 border-b border-gray-200 dark:border-gray-700 ${collapsed ? 'justify-center px-2' : 'px-6'}`}>
        {!collapsed && (
          <span className="text-xl font-bold text-gray-900 dark:text-white">CloudShop</span>
        )}
        {collapsed && <span className="text-xl font-bold text-blue-600">C</span>}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/admin' || item.path === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
                  }`
                }
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-gray-200 dark:border-gray-700 p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          {collapsed ? <HiChevronRight className="w-5 h-5" /> : <HiChevronLeft className="w-5 h-5" />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
