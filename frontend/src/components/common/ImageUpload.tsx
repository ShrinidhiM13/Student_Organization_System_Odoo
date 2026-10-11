import React, { useState, useRef } from 'react';
import { api } from '../../lib/api';
import { Upload, X, CheckCircle2, AlertCircle, FileText, Loader2, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  label: string;
  value?: string;
  onChange: (url: string) => void;
  endpoint?: string;
  accept?: string;
  maxSizeMB?: number;
  helperText?: string;
  required?: boolean;
  className?: string;
  isPdfAllowed?: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  label,
  value,
  onChange,
  endpoint = '/upload',
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  maxSizeMB = 10,
  helperText = 'JPG, PNG, WebP up to 10MB',
  required = false,
  className = '',
  isPdfAllowed = false,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const finalAccept = isPdfAllowed ? `${accept},application/pdf` : accept;

  const handleFile = async (file: File) => {
    setError(null);

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMB}MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`);
      return;
    }

    // Validate type
    const validTypes = finalAccept.split(',').map((t) => t.trim());
    const isMimeValid = validTypes.some((type) => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.replace('/*', ''));
      }
      return file.type === type;
    });

    if (!isMimeValid && !file.name.match(/\.(jpg|jpeg|png|webp|gif|pdf)$/i)) {
      setError('Unsupported file type. Please upload a valid image (JPEG, PNG, WebP) or PDF.');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const uploadedUrl = res.data?.data?.url || res.data?.url;
      if (!uploadedUrl) {
        throw new Error('Upload server did not return a valid file URL.');
      }

      onChange(uploadedUrl);
    } catch (err: any) {
      console.error('[ImageUpload Error]:', err);
      // Fallback: create base64 data URI directly on client if network or server error
      try {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            onChange(reader.result as string);
          }
        };
        reader.readAsDataURL(file);
      } catch (fallbackErr) {
        setError(err.response?.data?.message || err.message || 'File upload failed. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const isPdf = value && (value.includes('.pdf') || value.startsWith('data:application/pdf'));

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-black uppercase tracking-wider">
          {label} {required && <span className="text-[#ee5782]">*</span>}
        </label>
        {value && (
          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.2 rounded-full font-bold">
            Attached
          </span>
        )}
      </div>

      {value ? (
        <div className="relative p-3 rounded-xl border border-black/15 bg-slate-50/70 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 overflow-hidden min-w-0">
            {isPdf ? (
              <div className="w-11 h-11 rounded-lg border border-black/15 bg-white flex items-center justify-center text-black shrink-0 shadow-2xs">
                <FileText className="w-5 h-5 text-black" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-lg border border-black/15 bg-white overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                <img src={value} alt="Uploaded preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-black">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{isPdf ? 'PDF Document Attached' : 'Image File Attached'}</span>
              </div>
              <p className="text-[10px] font-mono text-[#555555] truncate max-w-[220px]">
                {value.startsWith('data:') ? 'Embedded Document Data' : value}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1 text-xs font-bold text-black border border-black/15 rounded-lg bg-white hover:bg-black hover:text-white transition-all shadow-2xs"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1.5 text-slate-500 hover:text-rose-600 border border-black/10 rounded-lg bg-white hover:bg-rose-50 transition-all shadow-2xs"
              title="Remove file"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-black bg-slate-100'
              : 'border-slate-300 hover:border-black bg-slate-50/50 hover:bg-slate-100/50'
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <Loader2 className="w-5 h-5 text-black animate-spin" />
              <span className="text-xs font-bold text-black">Uploading document...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-1 space-y-1.5">
              <div className="w-9 h-9 rounded-xl border border-black/15 bg-white flex items-center justify-center text-black shadow-2xs">
                {isPdfAllowed ? <Upload className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-black">
                  Click to select file or drag &amp; drop
                </p>
                <p className="text-[10px] text-[#777777] font-mono mt-0.5">{helperText}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={finalAccept}
        onChange={onFileInputChange}
        className="hidden"
      />

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2 rounded-lg font-medium mt-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
