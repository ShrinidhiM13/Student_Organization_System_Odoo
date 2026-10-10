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
      <label className="block text-xs font-semibold text-black">
        {label} {required && <span className="text-[#ee5782]">*</span>}
      </label>

      {value ? (
        <div className="relative p-2.5 rounded-lg border border-black bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            {isPdf ? (
              <div className="w-12 h-12 rounded border border-black bg-slate-100 flex items-center justify-center text-black flex-shrink-0">
                <FileText className="w-6 h-6 text-black" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded border border-black bg-slate-50 overflow-hidden flex-shrink-0 flex items-center justify-center">
                <img src={value} alt="Uploaded preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-black">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#74ad00]" />
                <span className="truncate">{isPdf ? 'PDF Document Uploaded' : 'Image Uploaded'}</span>
              </div>
              <p className="text-[11px] text-[#555555] truncate max-w-[200px]">
                {value.startsWith('data:') ? 'Embedded Document Reference' : value}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1 text-[11px] font-bold text-black border border-black rounded-full hover:bg-slate-100 transition-all"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1 text-black hover:text-[#ee5782] border border-black rounded-full hover:bg-red-50 transition-all"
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
          className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
            dragOver ? 'border-[#6ca2fc] bg-blue-50/50' : 'border-slate-300 hover:border-black bg-slate-50/50'
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <Loader2 className="w-6 h-6 text-black animate-spin" />
              <span className="text-xs font-semibold text-black">Uploading document...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-1 space-y-1.5">
              <div className="w-8 h-8 rounded-full border border-black bg-white flex items-center justify-center text-black">
                {isPdfAllowed ? <Upload className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-black">
                  Click to upload or drag &amp; drop
                </p>
                <p className="text-[11px] text-[#777777] mt-0.5">{helperText}</p>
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
        <div className="flex items-center gap-1.5 text-[11px] text-[#ee5782] font-semibold mt-1">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
