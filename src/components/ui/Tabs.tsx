import { cn } from '../../utils/cn';

interface Tab {
  key: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (key: string) => void;
  className?: string;
}

export default function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div className={cn('flex border-b border-border overflow-x-auto', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={cn(
            'px-5 py-3 text-sm font-display tracking-wide transition-colors whitespace-nowrap cursor-pointer',
            activeTab === tab.key
              ? 'text-white border-b-2 border-white'
              : 'text-text-muted hover:text-white border-b-2 border-transparent'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
