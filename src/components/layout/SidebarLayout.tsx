import { cn } from '../../utils/cn';
import type { ReactNode } from 'react';

interface SidebarLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function SidebarLayout({ sidebar, children, className }: SidebarLayoutProps) {
  return (
    <div className={cn('flex flex-col lg:flex-row gap-6 lg:gap-8', className)}>
      <aside className="w-full lg:w-72 xl:w-80 shrink-0">
        {sidebar}
      </aside>
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}
