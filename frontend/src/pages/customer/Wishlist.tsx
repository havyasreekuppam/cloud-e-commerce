import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiTrash, HiShoppingCart, HiStar, HiHeart, HiShoppingBag } from 'react-icons/hi';
import { useCart } from '../../context/CartContext';
import { Product } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

const defaultWishlist: Product[] = [
  { id: '3', name: 'Ultra-Wide Monitor 34"', description: '3440x1440, 144Hz', price: 599.99, originalPrice: 699.99, category: 'Electronics', brand: 'ViewPro', images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop'], rating: 4.9, reviewCount: 312, stock: 12, sku: 'MW-3400', specifications: {}, createdAt: '2024-01-03', isActive: true },
  { id: '5', name: 'Smart Watch Pro', description: 'Health tracking, GPS, AMOLED', price: 399.99, originalPrice: 449.99, category: 'Wearables', brand: 'TechWear', images: ['https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=400&h=300&fit=crop'], rating: 4.7, reviewCount: 423, stock: 56, sku: 'SW-5000', specifications: {}, createdAt: '2024-01-05', isActive: true },
  { id: '4', name: 'Ergonomic Office Chair', description: 'Lumbar support, mesh back', price: 449.99, category: 'Furniture', brand: 'ComfortPlus', images: ['https://images.unsplash.com/photo-1580480055497-93f0da0f8f80?w=400&h=300&fit=crop'], rating: 4.5, reviewCount: 145, stock: 30, sku: 'CH-4000', specifications: {}, createdAt: '2024-01-04', isActive: true },
  { id: '8', name: 'Laptop Stand Aluminum', description: 'Adjustable height, heat dissipation', price: 69.99, originalPrice: 89.99, category: 'Accessories', brand: 'DeskPro', images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop'], rating: 4.6, reviewCount: 234, stock: 85, sku: 'LS-300', specifications: {}, createdAt: '2024-01-08', isActive: true },
];

const Wishlist: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [wishlistItems, setWishlistItems] = useState<Product[]>(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : defaultWishlist;
  });

  React.useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  const removeFromWishlist = (productId: string) => {
    setWishlistItems(prev => prev.filter(p => p.id !== productId));
    toast.success('Removed from wishlist');
  };

  const moveToCart = (product: Product) => {
    addToCart(product);
    setWishlistItems(prev => prev.filter(p => p.id !== product.id));
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Wishlist</h1>
        <EmptyState
          icon={<HiHeart className="w-16 h-16" />}
          title="Your wishlist is empty"
          description="Save items you love to your wishlist and come back to them later."
          action={{ label: 'Browse Products', onClick: () => navigate('/products') }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Wishlist ({wishlistItems.length})</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {wishlistItems.map((product) => (
          <Card key={product.id} padding={false}>
            <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-t-lg flex items-center justify-center relative cursor-pointer overflow-hidden" onClick={() => navigate(`/products/${product.id}`)}>
              {product.images.length > 0 ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <HiShoppingBag className="w-12 h-12 text-gray-300 dark:text-gray-600" />
              )}
              <button
                onClick={(e) => { e.stopPropagation(); removeFromWishlist(product.id); }}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-white dark:bg-gray-800 shadow-sm text-red-500 hover:bg-red-50"
              >
                <HiTrash className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">{product.brand}</p>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mt-0.5 truncate">{product.name}</h3>
              <div className="flex items-center gap-1 mt-1">
                <HiStar className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400">{product.rating}</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-lg font-semibold text-gray-900 dark:text-white">${product.price}</span>
                {product.originalPrice && <span className="text-sm text-gray-400 line-through">${product.originalPrice}</span>}
              </div>
              <Button variant="primary" fullWidth size="sm" className="mt-3" icon={<HiShoppingCart className="w-4 h-4" />} onClick={() => moveToCart(product)}>
                Add to Cart
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
