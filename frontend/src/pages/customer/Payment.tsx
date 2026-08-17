import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HiCheckCircle, HiXCircle, HiClock, HiQrcode } from 'react-icons/hi';
import { useCart } from '../../context/CartContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const QRCode: React.FC<{ value: string; size?: number }> = ({ value, size = 160 }) => {
  const modules = useMemo(() => {
    const data = value.slice(0, 25);
    const grid: boolean[][] = [];
    const s = 21;
    for (let r = 0; r < s; r++) {
      grid[r] = [];
      for (let c = 0; c < s; c++) {
        const isFinderPattern =
          (r < 7 && c < 7) || (r < 7 && c >= s - 7) || (r >= s - 7 && c < 7);
        const isBorder =
          (r === 0 || r === 6 || c === 0 || c === 6) && (r < 7 && c < 7) ||
          (r === 0 || r === 6 || c === s - 7 || c === s - 1) && (r < 7 && c >= s - 7) ||
          (r === s - 7 || r === s - 1 || c === 0 || c === 6) && (r >= s - 7 && c < 7);
        const isInner =
          (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
          (r >= 2 && r <= 4 && c >= s - 5 && c <= s - 3) ||
          (r >= s - 5 && r <= s - 3 && c >= 2 && c <= 4);
        if (isFinderPattern) {
          grid[r][c] = isBorder || isInner;
        } else {
          const charCode = data.charCodeAt((r * s + c) % data.length) || 0;
          grid[r][c] = ((charCode + r * 7 + c * 13) % 3) !== 0;
        }
      }
    }
    return grid;
  }, [value]);

  const cellSize = size / 21;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      <rect width={size} height={size} fill="white" />
      {modules.map((row, r) =>
        row.map((cell, c) =>
          cell ? <rect key={`${r}-${c}`} x={c * cellSize} y={r * cellSize} width={cellSize} height={cellSize} fill="black" /> : null
        )
      )}
    </svg>
  );
};

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearCart } = useCart();
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');

  const orderData = (location.state as any) || { orderId: 'ORD-2024-006', amount: 299.99, method: 'card' };
  const transactionId = useMemo(() => 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase(), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStatus('success');
      clearCart();
    }, 2500);
    return () => clearTimeout(timer);
  }, [clearCart]);

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <Card>
        <div className="text-center py-8">
          {status === 'processing' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <HiClock className="w-8 h-8 text-yellow-600 animate-pulse" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Processing Payment</h2>
              <p className="text-gray-500 dark:text-gray-400">Scan the QR code below to complete payment</p>
              <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200 dark:border-gray-600 inline-block">
                <QRCode value={`pay:${orderData.orderId}:${orderData.amount}`} size={160} />
              </div>
              <p className="text-xs text-gray-400 mt-3">Order: {orderData.orderId} &middot; Amount: ${orderData.amount?.toFixed(2)}</p>
              <div className="mt-4 w-48 mx-auto h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '70%' }} />
              </div>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <HiCheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Payment Successful!</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Your order has been placed successfully.</p>

              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 text-left space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Order ID</span>
                  <span className="font-medium text-gray-900 dark:text-white">{orderData.orderId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Transaction ID</span>
                  <span className="font-medium text-gray-900 dark:text-white">{transactionId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-medium text-gray-900 dark:text-white">${orderData.amount?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Payment Method</span>
                  <span className="font-medium text-gray-900 dark:text-white capitalize">{orderData.method}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Status</span>
                  <span className="font-medium text-green-600">Paid</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="primary" fullWidth onClick={() => navigate('/orders')}>
                  View Orders
                </Button>
                <Button variant="secondary" fullWidth onClick={() => navigate('/products')}>
                  Continue Shopping
                </Button>
              </div>
            </>
          )}

          {status === 'failed' && (
            <>
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <HiXCircle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Payment Failed</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">We couldn't process your payment. Please try again.</p>
              <div className="flex gap-3">
                <Button variant="primary" fullWidth onClick={() => setStatus('processing')}>
                  Retry Payment
                </Button>
                <Button variant="secondary" fullWidth onClick={() => navigate('/cart')}>
                  Back to Cart
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Payment;
