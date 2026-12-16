import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...rest }, ref) => {
    const variants: Record<string, string> = {
      primary: 'btn-primary',
      outline: 'btn-outline',
      ghost:   'btn-ghost',
      danger:  'btn-danger',
    };
    const sizes: Record<string, string> = {
      sm: 'px-3 py-1 text-xs',
      md: '',
      lg: 'px-5 py-2.5 text-base',
    };
    return (
      <button ref={ref} className={cn(variants[variant], sizes[size], className)} {...rest}>
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
