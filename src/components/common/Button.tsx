import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'white';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

  const variantStyles = {
    // Primary Action (Merkezi aksiyon belirteci)
    primary:
      'bg-primary-600 hover:bg-primary-700 text-white shadow-xs hover:shadow active:scale-[0.99] focus-visible:ring-primary-500 border border-transparent font-semibold',
    // Secondary Deep Slate (Temiz nötr koyu zemin)
    secondary:
      'bg-slate-900 hover:bg-slate-800 text-white shadow-xs hover:shadow active:scale-[0.99] focus-visible:ring-slate-900 border border-transparent font-medium',
    // Danger / Alert Action
    danger:
      'bg-danger-600 hover:bg-danger-700 text-white shadow-xs hover:shadow active:scale-[0.99] focus-visible:ring-danger-500 border border-transparent font-medium',
    // Outline
    outline:
      'border border-slate-300 hover:border-slate-400 bg-white text-slate-800 hover:bg-slate-50 focus-visible:ring-primary-500 font-medium',
    // Ghost
    ghost:
      'bg-transparent hover:bg-slate-100 text-slate-700 hover:text-slate-900 focus-visible:ring-slate-400 font-medium',
    // White Card Action
    white:
      'bg-white text-slate-900 hover:bg-slate-50 shadow-xs border border-slate-200 active:scale-[0.99] focus-visible:ring-slate-300 font-medium',
  }[variant];

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-5 py-3 gap-2.5 font-semibold',
  }[size];

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${widthStyle} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8H4z"
          ></path>
        </svg>
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
