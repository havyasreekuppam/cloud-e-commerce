import React from 'react';

interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string;
  height?: string;
  className?: string;
  count?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({ variant = 'text', width, height, className = '', count = 1 }) => {
  const base = 'animate-pulse bg-gray-200 dark:bg-gray-700';

  const variants = {
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  const style: React.CSSProperties = {
    width: width || (variant === 'circular' ? '40px' : '100%'),
    height: height || (variant === 'circular' ? '40px' : variant === 'rectangular' ? '120px' : '16px'),
  };

  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div key={i} className={`${base} ${variants[variant]} ${className} ${i > 0 ? 'mt-2' : ''}`} style={style} />
      ))}
    </>
  );
};

export default Skeleton;
