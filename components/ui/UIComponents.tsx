import React from 'react';
import { clsx } from 'clsx';
import { OrderStatus } from '../../types';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' }> = ({ className, variant = 'primary', ...props }) => {
  const baseStyles = "px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500",
    secondary: "bg-gray-800 text-white hover:bg-gray-900 focus:ring-gray-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    outline: "border-2 border-brand-600 text-brand-600 hover:bg-brand-50 focus:ring-brand-500",
    ghost: "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
  };

  return <button className={clsx(baseStyles, variants[variant], className)} {...props} />;
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={clsx("bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden", className)}>
    {children}
  </div>
);

export const Badge: React.FC<{ children: React.ReactNode; color?: 'green' | 'yellow' | 'red' | 'blue' | 'gray' }> = ({ children, color = 'gray' }) => {
  const colors = {
    green: "bg-green-100 text-green-800",
    yellow: "bg-yellow-100 text-yellow-800",
    red: "bg-red-100 text-red-800",
    blue: "bg-blue-100 text-blue-800",
    gray: "bg-gray-100 text-gray-800",
  };
  return <span className={clsx("px-2.5 py-0.5 rounded-full text-xs font-semibold", colors[color])}>{children}</span>;
};

export const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  switch (status) {
    case OrderStatus.PENDING: return <Badge color="yellow">Pending</Badge>;
    case OrderStatus.PREPARING: return <Badge color="blue">Preparing</Badge>;
    case OrderStatus.READY: return <Badge color="green">Ready</Badge>;
    case OrderStatus.COMPLETED: return <Badge color="gray">Completed</Badge>;
    case OrderStatus.CANCELLED: return <Badge color="red">Cancelled</Badge>;
    default: return <Badge>Unknown</Badge>;
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR' }).format(amount);
};