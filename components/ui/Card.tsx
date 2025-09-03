'use client';

import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export default function Card({
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  onClick,
}: CardProps) {
  // Base styles
  const baseStyles = 'rounded-lg overflow-hidden';
  
  // Variant styles
  const variantStyles = {
    default: 'bg-surface shadow-card',
    elevated: 'bg-surface shadow-modal',
    outlined: 'bg-surface border border-gray-200',
  };
  
  // Padding styles
  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };
  
  // Interactive styles
  const interactiveStyles = onClick ? 'cursor-pointer transition-transform hover:scale-[1.01]' : '';
  
  // Combined styles
  const cardStyles = `${baseStyles} ${variantStyles[variant]} ${paddingStyles[padding]} ${interactiveStyles} ${className}`;

  return (
    <div className={cardStyles} onClick={onClick}>
      {children}
    </div>
  );
}

