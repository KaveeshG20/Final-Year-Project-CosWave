import { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';

interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export default function Dropdown({ options, value, onChange, placeholder = 'Select...', label, className }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selected = options.find(o => o.value === value);

  return (
    <div className={cn('w-full relative', className)} ref={ref}>
      {label && <label className="block text-sm text-text-muted mb-1 font-sans">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-surface border border-border text-left px-4 py-2.5 flex items-center justify-between transition-colors focus:border-white cursor-pointer"
      >
        <span className={selected ? 'text-white' : 'text-text-muted/50'}>{selected?.label || placeholder}</span>
        <svg className={cn('w-4 h-4 text-text-muted transition-transform', isOpen && 'rotate-180')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {isOpen && (
        <div className="absolute z-40 w-full mt-1 bg-surface border border-border max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={cn(
                'w-full px-4 py-2.5 text-left text-sm transition-colors cursor-pointer',
                opt.value === value ? 'bg-white text-black' : 'text-white hover:bg-white/10'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
