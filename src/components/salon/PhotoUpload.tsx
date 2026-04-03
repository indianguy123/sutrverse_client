import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PhotoUploadProps {
  currentUrl?: string;
  onUpload: (url: string) => void;
}

export function PhotoUpload({ currentUrl, onUpload }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(currentUrl);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setUploading(true);

    try {
      const form = new FormData();
      form.append('file', file);

      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || '/api';
      const res = await fetch(`${API_BASE}/owner/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });

      if (!res.ok) throw new Error('Upload failed');
      const { data } = await res.json();
      if (data?.secure_url) {
        onUpload(data.secure_url);
      } else {
        throw new Error('Upload failed — no url returned');
      }
    } catch {
      setPreview(currentUrl);
    } finally {
      setUploading(false);
    }
  }, [currentUrl, onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 1,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer',
        isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
        preview ? 'p-2' : 'p-6',
        uploading && 'opacity-60'
      )}
    >
      <input {...getInputProps()} />
      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="Preview"
            className="w-24 h-24 rounded-full object-cover mx-auto block"
          />
          {uploading && (
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
              <Loader2 size={16} className="text-white animate-spin" />
            </div>
          )}
        </div>
      ) : (
        <div className="text-center">
          <Upload size={24} className="mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            {isDragActive ? 'Drop photo here' : 'Drag a photo or click to select'}
          </p>
          <p className="text-xs text-muted-foreground/60 mt-1">Max 5 MB</p>
        </div>
      )}
    </div>
  );
}
