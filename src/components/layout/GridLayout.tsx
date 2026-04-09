import { cn } from '../../utils/cn';
import type { ReactNode } from 'react';

interface GridLayoutProps {
  children: ReactNode;
  cols?: 1 | 2 | 3 | 4;
  className?: string;
}

const colsMap = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

export default function GridLayout({ children, cols = 3, className }: GridLayoutProps) {
  return (
    <div className={cn('grid gap-5', colsMap[cols], className)}>
      {children}
    </div>
  );
}
