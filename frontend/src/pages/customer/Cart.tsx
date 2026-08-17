import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiTrash, HiPlus, HiMinus, HiShoppingBag } from 'react-icons/hi';
import { useCart } from '../../context/CartContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { items, totalPrice, updateQuantity, removeFromCart, applyCoupon, discount, couponCode, clearCart } = useCart();
  const [couponInput, setCouponInput] = useState('');

  const discountAmount = (totalPrice * discount) / 100;
  const tax = (totalPrice - discountAmount) * 0.08;
  const finalTotal = totalPrice - discountAmount + tax;

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Shopping Cart</h1>
        <EmptyState
          icon={<HiShoppingBag className="w-16 h-16" />}
          title="Your cart is empty"
          description="Looks like you haven't added any products to your cart yet."
          action={{ label: 'Browse Products', onClick: () => navigate('/products') }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Shopping Cart ({items.length})</h1>
        <Button variant="ghost" size="sm" onClick={clearCart}>Clear Cart</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center flex-shrink-0">
                  <HiShoppingBag className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.product.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.product.category}</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">${item.product.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-md">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    >
                      <HiMinus className="w-3 h-3" />
                    </button>
                    <span className="px-3 text-sm font-medium text-gray-900 dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    >
                      <HiPlus className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white w-20 text-right">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <HiTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          <Card>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Order Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
                <span className="text-gray-900 dark:text-white">${totalPrice.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-green-600">Discount ({discount}%)</span>
                  <span className="text-green-600">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Tax (8%)</span>
                <span className="text-gray-900 dark:text-white">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between">
                <span className="font-medium text-gray-900 dark:text-white">Total</span>
                <span className="text-lg font-bold text-gray-900 dark:text-white">${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Coupon Code</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter code"
                className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Button variant="secondary" size="md" onClick={() => applyCoupon(couponInput)}>Apply</Button>
            </div>
            {couponCode && (
              <p className="text-xs text-green-600 mt-2">Coupon "{couponCode}" applied!</p>
            )}
            <p className="text-xs text-gray-400 mt-2">Try: SAVE10, SAVE20, WELCOME</p>
          </Card>

          <Button variant="primary" fullWidth size="lg" onClick={() => navigate('/checkout')}>
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
