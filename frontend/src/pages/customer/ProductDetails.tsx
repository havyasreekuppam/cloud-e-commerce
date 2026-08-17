import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HiStar, HiShoppingCart, HiHeart, HiArrowLeft, HiShoppingBag } from 'react-icons/hi';
import { useCart } from '../../context/CartContext';
import { Product, Review } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

const mockProduct: Product = {
  id: '1',
  name: 'Wireless Noise-Cancelling Headphones',
  description: 'Experience premium sound quality with our latest noise-cancelling headphones. Featuring advanced ANC technology, 30-hour battery life, and ultra-comfortable ear cushions designed for extended listening sessions. Perfect for work, travel, and everything in between.',
  price: 299.99,
  originalPrice: 349.99,
  category: 'Electronics',
  brand: 'AudioTech',
  images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop'],
  rating: 4.8,
  reviewCount: 256,
  stock: 45,
  sku: 'WH-1000',
  specifications: {
    'Battery Life': '30 hours',
    'Driver Size': '40mm',
    'Connectivity': 'Bluetooth 5.2',
    'Weight': '250g',
    'Noise Cancellation': 'Active (ANC)',
    'Frequency Response': '20Hz - 20kHz',
    'Impedance': '32 Ohm',
    'Charging': 'USB-C, Fast Charge',
  },
  createdAt: '2024-01-01',
  isActive: true,
};

const mockReviews: Review[] = [
  { id: '1', userId: '1', userName: 'Alex Johnson', rating: 5, comment: 'Best headphones I\'ve ever owned. The noise cancellation is incredible and the sound quality is superb.', createdAt: '2024-01-10' },
  { id: '2', userId: '2', userName: 'Sarah Miller', rating: 4, comment: 'Great sound quality and comfortable fit. Battery life is impressive. Only wish the case was a bit smaller.', createdAt: '2024-01-15' },
  { id: '3', userId: '3', userName: 'Michael Chen', rating: 5, comment: 'Perfect for long flights. The ANC blocks out all engine noise. Highly recommended!', createdAt: '2024-01-20' },
];

const relatedProducts: Product[] = [
  { id: '2', name: 'Mechanical Keyboard RGB', description: '', price: 159.99, category: 'Electronics', brand: 'KeyMaster', images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop'], rating: 4.6, reviewCount: 189, stock: 78, sku: 'KB-2000', specifications: {}, createdAt: '2024-01-02', isActive: true },
  { id: '6', name: 'Portable SSD 2TB', description: '', price: 179.99, category: 'Storage', brand: 'DataFast', images: ['https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=300&fit=crop'], rating: 4.8, reviewCount: 567, stock: 120, sku: 'SSD-2000', specifications: {}, createdAt: '2024-01-06', isActive: true },
  { id: '9', name: 'Bluetooth Speaker', description: '', price: 89.99, category: 'Audio', brand: 'SoundWave', images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop'], rating: 4.4, reviewCount: 178, stock: 65, sku: 'BS-500', specifications: {}, createdAt: '2024-01-09', isActive: true },
];

const ProductDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');

  const product = mockProduct;

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      >
        <HiArrowLeft className="w-4 h-4" /> Back to products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden">
          {product.images.length > 0 ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <HiShoppingBag className="w-24 h-24 text-gray-300 dark:text-gray-600" />
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="info">{product.category}</Badge>
              <span className="text-sm text-gray-500">{product.brand}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <HiStar key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-200'}`} />
                ))}
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">{product.rating} ({product.reviewCount} reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">${product.price}</span>
            {product.originalPrice && (
              <>
                <span className="text-xl text-gray-400 line-through">${product.originalPrice}</span>
                <Badge variant="success">{Math.round((1 - product.price / product.originalPrice) * 100)}% OFF</Badge>
              </>
            )}
          </div>

          <p className="text-gray-600 dark:text-gray-400">{product.description}</p>

          <div className="flex items-center gap-3">
            <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-md">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">-</button>
              <span className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white border-x border-gray-200 dark:border-gray-600">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">+</button>
            </div>
            <span className="text-sm text-gray-500">{product.stock} in stock</span>
          </div>

          <div className="flex gap-3">
            <Button variant="primary" size="lg" icon={<HiShoppingCart className="w-5 h-5" />} onClick={handleAddToCart} className="flex-1">
              Add to Cart
            </Button>
            <Button variant="secondary" size="lg" onClick={() => toast.success('Added to wishlist')}>
              <HiHeart className="w-5 h-5" />
            </Button>
          </div>

          <div className="text-sm text-gray-500 dark:text-gray-400">
            <p>SKU: {product.sku}</p>
            <p>Free shipping on orders over $50</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-8">
          {(['description', 'specs', 'reviews'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab === 'specs' ? 'Specifications' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'description' && (
        <Card>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{product.description}</p>
        </Card>
      )}

      {activeTab === 'specs' && (
        <Card>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(product.specifications).map(([key, value]) => (
              <div key={key} className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                <span className="text-sm text-gray-500 dark:text-gray-400">{key}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{value}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {mockReviews.map(review => (
            <Card key={review.id}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{review.userName.charAt(0)}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{review.userName}</span>
                </div>
                <span className="text-xs text-gray-400">{review.createdAt}</span>
              </div>
              <div className="flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <HiStar key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400' : 'text-gray-200'}`} />
                ))}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Related Products */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Related Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedProducts.map(p => (
            <Card key={p.id} hover onClick={() => navigate(`/products/${p.id}`)} padding={false}>
              <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-t-lg flex items-center justify-center overflow-hidden">
                {p.images.length > 0 ? (
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <HiShoppingBag className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                )}
              </div>
              <div className="p-4">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.name}</h3>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-semibold text-gray-900 dark:text-white">${p.price}</span>
                  <div className="flex items-center gap-1">
                    <HiStar className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-gray-500">{p.rating}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
