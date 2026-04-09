import { useCallback, useState } from 'react';
import { cn } from '../../utils/cn';

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  onUpload: (files: File[]) => void;
  label?: string;
  className?: string;
  maxSize?: number; // MB
}

export default function FileUpload({
  accept = 'image/*',
  multiple = false,
  onUpload,
  label = 'Upload files',
  className,
  maxSize = 5,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);

  const handleFiles = useCallback((files: FileList) => {
    const valid = Array.from(files).filter(f => f.size <= maxSize * 1024 * 1024);
    if (valid.length > 0) {
      setFileNames(valid.map(f => f.name));
      onUpload(valid);
    }
  }, [maxSize, onUpload]);

  return (
    <div className={cn('w-full', className)}>
      {label && <label className="block text-sm text-text-muted mb-1 font-sans">{label}</label>}
      <div
        className={cn(
          'border-2 border-dashed border-border p-8 text-center transition-colors cursor-pointer',
          isDragging && 'border-white bg-white/5'
        )}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = accept;
          input.multiple = multiple;
          input.onchange = () => input.files && handleFiles(input.files);
          input.click();
        }}
      >
        <svg className="w-8 h-8 mx-auto mb-2 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
        </svg>
        <p className="text-sm text-text-muted">Drag & drop or click to upload</p>
        <p className="text-xs text-text-muted/50 mt-1">Max {maxSize}MB per file</p>
      </div>
      {fileNames.length > 0 && (
        <div className="mt-2 space-y-1">
          {fileNames.map((name, i) => (
            <p key={i} className="text-xs text-text-muted font-mono truncate">{name}</p>
          ))}
        </div>
      )}
    </div>
  );
}
