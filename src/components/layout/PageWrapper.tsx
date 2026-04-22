import { cn } from '../../utils/cn';
import type { ReactNode } from 'react';

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
}

export default function PageWrapper({ children, className }: PageWrapperProps) {
  return (
    <main className={cn('min-h-screen', className)}>
      {children}
    </main>
  );
}
