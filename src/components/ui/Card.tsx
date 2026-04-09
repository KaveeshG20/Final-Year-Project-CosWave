import { cn } from '../../utils/cn';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  hover?: boolean;
  border?: boolean;
  className?: string;
  onClick?: () => void;
}

export default function Card({ children, hover = false, border = true, className, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-bg-alt p-5',
        border && 'border border-border',
        hover && 'transition-colors duration-200 hover:bg-surface cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}
