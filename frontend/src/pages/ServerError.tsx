import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';

const ServerError: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 px-4">
      <div className="text-center">
        <p className="text-6xl font-bold text-red-500 mb-4">500</p>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Server Error</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto">
          Something went wrong on our end. Please try again later or contact support if the problem persists.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="primary" onClick={() => navigate('/')}>
            Go Home
          </Button>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServerError;
