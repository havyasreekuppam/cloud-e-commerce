import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { HiSearch, HiFilter, HiViewGrid, HiStar, HiShoppingCart, HiHeart, HiShoppingBag } from 'react-icons/hi';
import { useCart } from '../../context/CartContext';
import { Product } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

const mockProducts: Product[] = [
  { id: '1', name: 'Wireless Noise-Cancelling Headphones', description: 'Premium sound quality with ANC', price: 299.99, originalPrice: 349.99, category: 'Electronics', brand: 'AudioTech', images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop'], rating: 4.8, reviewCount: 256, stock: 45, sku: 'WH-1000', specifications: { 'Battery Life': '30 hours', 'Driver Size': '40mm' }, createdAt: '2024-01-01', isActive: true },
  { id: '2', name: 'Mechanical Keyboard RGB', description: 'Cherry MX switches, full RGB', price: 159.99, category: 'Electronics', brand: 'KeyMaster', images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop'], rating: 4.6, reviewCount: 189, stock: 78, sku: 'KB-2000', specifications: { 'Switch Type': 'Cherry MX Red', 'Layout': 'Full Size' }, createdAt: '2024-01-02', isActive: true },
  { id: '3', name: 'Ultra-Wide Monitor 34"', description: '3440x1440 resolution, 144Hz', price: 599.99, originalPrice: 699.99, category: 'Electronics', brand: 'ViewPro', images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop'], rating: 4.9, reviewCount: 312, stock: 12, sku: 'MW-3400', specifications: { 'Resolution': '3440x1440', 'Refresh Rate': '144Hz' }, createdAt: '2024-01-03', isActive: true },
  { id: '4', name: 'Ergonomic Office Chair', description: 'Lumbar support, mesh back', price: 449.99, category: 'Furniture', brand: 'ComfortPlus', images: ['https://images.unsplash.com/photo-1580480055497-93f0da0f8f80?w=400&h=300&fit=crop'], rating: 4.5, reviewCount: 145, stock: 30, sku: 'CH-4000', specifications: { 'Material': 'Mesh', 'Weight Capacity': '300 lbs' }, createdAt: '2024-01-04', isActive: true },
  { id: '5', name: 'Smart Watch Pro', description: 'Health tracking, GPS, AMOLED', price: 399.99, originalPrice: 449.99, category: 'Wearables', brand: 'TechWear', images: ['https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=400&h=300&fit=crop'], rating: 4.7, reviewCount: 423, stock: 56, sku: 'SW-5000', specifications: { 'Display': 'AMOLED', 'Battery': '5 days' }, createdAt: '2024-01-05', isActive: true },
  { id: '6', name: 'Portable SSD 2TB', description: 'USB-C, 1050MB/s read speed', price: 179.99, category: 'Storage', brand: 'DataFast', images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=300&fit=crop'], rating: 4.8, reviewCount: 567, stock: 120, sku: 'SSD-2000', specifications: { 'Capacity': '2TB', 'Interface': 'USB-C 3.2' }, createdAt: '2024-01-06', isActive: true },
  { id: '7', name: 'Wireless Charging Pad', description: '15W fast charging, Qi compatible', price: 39.99, category: 'Accessories', brand: 'ChargeTech', images: ['https://images.unsplash.com/photo-1591290619380-867a2dfe39ea?w=400&h=300&fit=crop'], rating: 4.3, reviewCount: 89, stock: 200, sku: 'WC-100', specifications: { 'Power': '15W', 'Standard': 'Qi' }, createdAt: '2024-01-07', isActive: true },
  { id: '8', name: 'Laptop Stand Aluminum', description: 'Adjustable height, heat dissipation', price: 69.99, originalPrice: 89.99, category: 'Accessories', brand: 'DeskPro', images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop'], rating: 4.6, reviewCount: 234, stock: 85, sku: 'LS-300', specifications: { 'Material': 'Aluminum', 'Compatibility': 'Up to 17"' }, createdAt: '2024-01-08', isActive: true },
  { id: '9', name: 'Bluetooth Speaker Waterproof', description: 'IPX7 rated, 24hr battery', price: 89.99, category: 'Audio', brand: 'SoundWave', images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop'], rating: 4.4, reviewCount: 178, stock: 65, sku: 'BS-500', specifications: { 'Rating': 'IPX7', 'Battery': '24 hours' }, createdAt: '2024-01-09', isActive: true },
  { id: '10', name: 'USB-C Hub 7-in-1', description: 'HDMI, USB-A, SD card, ethernet', price: 54.99, category: 'Accessories', brand: 'ConnectPro', images: ['https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400&h=300&fit=crop'], rating: 4.5, reviewCount: 312, stock: 150, sku: 'HB-700', specifications: { 'Ports': '7', 'HDMI': '4K@60Hz' }, createdAt: '2024-01-10', isActive: true },
  { id: '11', name: 'Webcam 4K Pro', description: 'Auto-focus, noise cancelling mic', price: 129.99, category: 'Electronics', brand: 'CamTech', images: ['https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400&h=300&fit=crop'], rating: 4.6, reviewCount: 145, stock: 40, sku: 'WC-4000', specifications: { 'Resolution': '4K', 'FPS': '30' }, createdAt: '2024-01-11', isActive: true },
  { id: '12', name: 'Desk Lamp LED', description: 'Touch control, 5 color temperatures', price: 49.99, category: 'Furniture', brand: 'LightPro', images: ['https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&h=300&fit=crop'], rating: 4.4, reviewCount: 98, stock: 95, sku: 'DL-500', specifications: { 'Type': 'LED', 'Modes': '5' }, createdAt: '2024-01-12', isActive: true },
];

const categories = ['All', 'Electronics', 'Furniture', 'Wearables', 'Storage', 'Accessories', 'Audio'];

const Products: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) {
      setSearch(q);
      setCurrentPage(1);
    }
  }, [searchParams]);

  const filteredProducts = mockProducts
    .filter(p => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (p.price < priceRange[0] || p.price > priceRange[1]) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        case 'rating': return b.rating - a.rating;
        case 'name': return a.name.localeCompare(b.name);
        default: return 0;
      }
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addToCart(product);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Products</h1>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-md border ${showFilters ? 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-600 text-gray-400 hover:text-gray-600'}`}
          >
            <HiFilter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showFilters && (
        <Card>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="name">Name</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Rating</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Price: ${priceRange[1]}</label>
              <input
                type="range"
                min="0"
                max="1000"
                value={priceRange[1]}
                onChange={(e) => { setPriceRange([0, Number(e.target.value)]); setCurrentPage(1); }}
                className="w-full"
              />
            </div>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }}
            className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {paginatedProducts.map((product) => (
          <Card key={product.id} hover onClick={() => navigate(`/products/${product.id}`)} padding={false}>
            <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-t-lg flex items-center justify-center overflow-hidden">
              {product.images.length > 0 ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <HiShoppingBag className="w-12 h-12 text-gray-300 dark:text-gray-600" />
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 dark:text-gray-400">{product.category}</p>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white mt-0.5 truncate">{product.name}</h3>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); toast.success('Added to wishlist'); }}
                  className="text-gray-300 hover:text-pink-500 transition-colors"
                >
                  <HiHeart className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-1 mt-2">
                <HiStar className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">{product.rating}</span>
                <span className="text-xs text-gray-400">({product.reviewCount})</span>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">${product.price}</span>
                  {product.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">${product.originalPrice}</span>
                  )}
                </div>
                <button
                  onClick={(e) => handleAddToCart(e, product)}
                  className="p-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  <HiShoppingCart className="w-4 h-4" />
                </button>
              </div>
              {product.stock < 20 && (
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-2">Only {product.stock} left in stock</p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-16">
          <HiSearch className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No products found matching your criteria.</p>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}
    </div>
  );
};

export default Products;
