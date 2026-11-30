import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'brass' | 'crimson' | 'leather' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'brass',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    brass:
      'bg-[#C59B4B] text-[#211810] border border-[#D6B46A] hover:bg-[#D6B46A] shadow-md',
    crimson:
      'bg-[#8A2822] text-[#F2E6D0] border border-[#C59B4B]/70 hover:bg-[#6B252B] shadow-md',
    leather:
      'bg-[#2B1B12] text-[#F2E6D0] border border-[#8C6628] hover:border-[#C59B4B] hover:text-[#D6B46A]',
    ghost:
      'bg-transparent text-[#C59B4B] border border-transparent hover:border-[#8C6628] hover:text-[#F2E6D0]',
  };

  const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'px-3 py-1.5 text-sm min-h-[36px]',
    md: 'px-4 py-2 text-base min-h-[40px]',
    lg: 'px-6 py-2.5 text-base min-h-[44px]',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] font-label font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B4B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
