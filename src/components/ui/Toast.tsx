import { cn } from '../../utils/cn';
import { useUIStore } from '../../store/uiStore';

export default function Toast() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 border text-sm font-sans animate-[slideIn_0.3s_ease-out]',
            toast.type === 'success' && 'bg-bg-alt border-white text-white',
            toast.type === 'error' && 'bg-bg-alt border-red-500 text-red-400',
            toast.type === 'info' && 'bg-bg-alt border-text-muted text-text-muted'
          )}
        >
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => removeToast(toast.id)} className="text-text-muted hover:text-white cursor-pointer">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
