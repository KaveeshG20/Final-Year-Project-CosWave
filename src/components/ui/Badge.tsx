import { cn } from '../../utils/cn';
import type { ReactNode } from 'react';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'dark' | 'light';
  className?: string;
}

export default function Badge({ children, variant = 'dark', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-block px-2.5 py-0.5 text-xs font-mono tracking-wide rounded-full',
        variant === 'dark' && 'bg-white/10 text-white border border-border',
        variant === 'light' && 'bg-white text-black',
        className
      )}
    >
      {children}
    </span>
  );
}
