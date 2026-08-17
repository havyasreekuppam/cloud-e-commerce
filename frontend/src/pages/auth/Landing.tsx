import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiShoppingBag, HiLightningBolt, HiShieldCheck, HiGlobe } from 'react-icons/hi';
import { useTheme } from '../../context/ThemeContext';
import { HiMoon, HiSun } from 'react-icons/hi';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { isDark, toggle } = useTheme();

  const features = [
    { icon: <HiLightningBolt className="w-6 h-6" />, title: 'Lightning Fast', description: 'Built for speed with modern cloud infrastructure and edge delivery.' },
    { icon: <HiShieldCheck className="w-6 h-6" />, title: 'Secure by Default', description: 'Enterprise-grade security with end-to-end encryption and compliance.' },
    { icon: <HiGlobe className="w-6 h-6" />, title: 'Global Scale', description: 'Deploy worldwide with automatic scaling and zero configuration.' },
    { icon: <HiShoppingBag className="w-6 h-6" />, title: 'Modern Commerce', description: 'Everything you need to build a world-class e-commerce experience.' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <HiShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">CloudShop</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="p-2 rounded-md text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {isDark ? <HiSun className="w-5 h-5" /> : <HiMoon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white tracking-tight">
            Commerce for the{' '}
            <span className="text-blue-600">modern web</span>
          </h1>
          <p className="mt-6 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            A cloud-native e-commerce platform built for developers. Fast, secure, and infinitely scalable.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-8 py-3 text-base font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              Start for Free
            </button>
            <button
              onClick={() => navigate('/products')}
              className="w-full sm:w-auto px-8 py-3 text-base font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Explore Products
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-gray-200 dark:border-gray-800">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Built for scale</h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Everything you need to run a modern e-commerce business.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="p-6 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            &copy; 2024 CloudShop. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
