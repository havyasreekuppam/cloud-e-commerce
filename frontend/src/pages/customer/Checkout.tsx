import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, totalPrice, discount } = useCart();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    street: '123 Main St',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    country: 'United States',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');

  const discountAmount = (totalPrice * discount) / 100;
  const tax = (totalPrice - discountAmount) * 0.08;
  const shipping = 0;
  const finalTotal = totalPrice - discountAmount + tax + shipping;

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Order placed successfully!');
      navigate('/payment', { state: { orderId: 'ORD-2024-006', amount: finalTotal, method: paymentMethod } });
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <Card>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Street Address"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                />
              </div>
              <Input
                label="City"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
              />
              <Input
                label="State"
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
              />
              <Input
                label="ZIP Code"
                value={address.zipCode}
                onChange={(e) => setAddress({ ...address, zipCode: e.target.value })}
              />
              <Input
                label="Country"
                value={address.country}
                onChange={(e) => setAddress({ ...address, country: e.target.value })}
              />
            </div>
          </Card>

          {/* Payment Method */}
          <Card>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Payment Method</h2>
            <div className="space-y-3">
              {[
                { id: 'card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, Amex' },
                { id: 'paypal', label: 'PayPal', desc: 'Pay with your PayPal account' },
                { id: 'bank', label: 'Bank Transfer', desc: 'Direct bank transfer' },
              ].map((method) => (
                <label
                  key={method.id}
                  className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                    paymentMethod === method.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{method.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            {paymentMethod === 'card' && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Input label="Card Number" placeholder="4242 4242 4242 4242" />
                </div>
                <Input label="Expiry" placeholder="MM/YY" />
                <Input label="CVC" placeholder="123" />
              </div>
            )}
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400 truncate max-w-[200px]">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="text-gray-900 dark:text-white">${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-900 dark:text-white">${totalPrice.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-green-600">Discount</span>
                  <span className="text-green-600">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax</span>
                <span className="text-gray-900 dark:text-white">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between">
                <span className="font-medium text-gray-900 dark:text-white">Total</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">${finalTotal.toFixed(2)}</span>
              </div>
            </div>
            <Button variant="primary" fullWidth size="lg" className="mt-6" loading={loading} onClick={handlePlaceOrder}>
              Place Order
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
