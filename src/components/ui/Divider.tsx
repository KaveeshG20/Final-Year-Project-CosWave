import { cn } from '../../utils/cn';

interface DividerProps {
  orientation?: 'h' | 'v';
  className?: string;
}

export default function Divider({ orientation = 'h', className }: DividerProps) {
  return (
    <div
      className={cn(
        'bg-border',
        orientation === 'h' ? 'w-full h-px' : 'h-full w-px',
        className
      )}
    />
  );
}
