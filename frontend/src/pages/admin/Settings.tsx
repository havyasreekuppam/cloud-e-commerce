import React, { useState } from 'react';
import { HiUser, HiShieldCheck, HiBell, HiKey, HiPlus, HiTrash, HiClipboardCopy } from 'react-icons/hi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'api'>('profile');
  const [profile, setProfile] = useState({ name: 'Admin User', email: 'admin@cloudshop.com', phone: '+1 (555) 000-0000' });
  const [notifications, setNotifications] = useState({ email: true, push: true, orders: true, marketing: false, security: true });
  const [apiKeys] = useState([
    { id: '1', name: 'Production', key: 'sk_live_****************************abcd', createdAt: '2024-01-01', lastUsed: '2024-02-01' },
    { id: '2', name: 'Development', key: 'sk_test_****************************efgh', createdAt: '2024-01-15', lastUsed: '2024-01-31' },
  ]);

  const tabs = [
    { id: 'profile' as const, label: 'Profile', icon: <HiUser className="w-4 h-4" /> },
    { id: 'security' as const, label: 'Security', icon: <HiShieldCheck className="w-4 h-4" /> },
    { id: 'notifications' as const, label: 'Notifications', icon: <HiBell className="w-4 h-4" /> },
    { id: 'api' as const, label: 'API Keys', icon: <HiKey className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Settings</h1>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="sm:w-48 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <Card>
              <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Profile Settings</h2>
              <div className="space-y-4 max-w-md">
                <Input label="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                <Input label="Email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                <Input label="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                <Button variant="primary" onClick={() => toast.success('Profile saved')}>Save Changes</Button>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Security Settings</h2>
              <div className="space-y-4 max-w-md">
                <Input label="Current Password" type="password" />
                <Input label="New Password" type="password" />
                <Input label="Confirm New Password" type="password" />
                <Button variant="primary" onClick={() => toast.success('Password updated')}>Update Password</Button>
              </div>
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Two-Factor Authentication</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Add an extra layer of security to your account.</p>
                <Button variant="secondary" onClick={() => toast.success('2FA setup initiated')}>Enable 2FA</Button>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { key: 'email' as const, label: 'Email Notifications', desc: 'Receive notifications via email' },
                  { key: 'push' as const, label: 'Push Notifications', desc: 'Receive browser push notifications' },
                  { key: 'orders' as const, label: 'Order Updates', desc: 'Get notified about new orders and status changes' },
                  { key: 'marketing' as const, label: 'Marketing', desc: 'Receive marketing and promotional emails' },
                  { key: 'security' as const, label: 'Security Alerts', desc: 'Get notified about security events' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key] })}
                      className={`relative w-10 h-5 rounded-full transition-colors ${notifications[item.key] ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${notifications[item.key] ? 'left-5.5 translate-x-0' : 'left-0.5'}`}
                        style={{ left: notifications[item.key] ? '22px' : '2px' }}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Button variant="primary" onClick={() => toast.success('Preferences saved')}>Save Preferences</Button>
              </div>
            </Card>
          )}

          {activeTab === 'api' && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900 dark:text-white">API Keys</h2>
                <Button variant="primary" size="sm" icon={<HiPlus className="w-4 h-4" />} onClick={() => toast.success('API key created')}>
                  Create Key
                </Button>
              </div>
              <div className="space-y-3">
                {apiKeys.map(key => (
                  <div key={key.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{key.name}</p>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">{key.key}</p>
                      <p className="text-xs text-gray-400 mt-1">Created {key.createdAt} &middot; Last used {key.lastUsed}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toast.success('Key copied')} className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                        <HiClipboardCopy className="w-4 h-4" />
                      </button>
                      <button onClick={() => toast.success('Key deleted')} className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <HiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
