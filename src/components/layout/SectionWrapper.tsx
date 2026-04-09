import { cn } from '../../utils/cn';
import type { ReactNode } from 'react';

interface SectionWrapperProps {
  children: ReactNode;
  className?: string;
  inverted?: boolean;
  id?: string;
}

export default function SectionWrapper({ children, className, inverted = false, id }: SectionWrapperProps) {
  return (
    <section
      id={id}
      className={cn(
        'w-full py-16 sm:py-20 lg:py-24',
        inverted ? 'bg-invert-bg text-invert-text' : 'bg-bg text-text',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}
