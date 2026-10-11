import React, { useState, useRef } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import {
  X,
  UserCheck,
  CheckCircle2,
  RotateCw,
  FileText,
  Award,
  Upload,
  Image as ImageIcon,
  Trash2,
  Link as LinkIcon
} from 'lucide-react';

export const StudentVerificationModal: React.FC = () => {
  const { studentVerificationOpen, setStudentVerificationOpen, addToast, setMembershipPlanModalOpen } = useUIStore();
  const { user, updateUser } = useAuthStore();

  const [studentIdNumber, setStudentIdNumber] = useState(user?.studentIdNumber || '');
  const [collegeName, setCollegeName] = useState(user?.collegeName || 'Skyline Institute of Technology');
  const [department, setDepartment] = useState(user?.department || 'Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || 2026);
  const [idCardDocumentUrl, setIdCardDocumentUrl] = useState(
    'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800'
  );

  // File upload state
  const [uploading, setUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [showUrlFallback, setShowUrlFallback] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!studentVerificationOpen) return null;

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      addToast({
        type: 'error',
        title: 'File Too Large',
        message: 'ID Card image must be under 10MB in size.',
      });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await api.post('/upload/id-card', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const url = res.data.data?.url;
      if (url) {
        setIdCardDocumentUrl(url);
        setUploadedFileName(file.name);
        addToast({
          type: 'success',
          title: 'ID Card Uploaded',
          message: 'Document uploaded and attached successfully.',
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Upload Failed',
        message: err.response?.data?.message || 'Could not upload file. Try entering a URL instead.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/verification/student/submit', {
        studentIdNumber,
        collegeName,
        department,
        graduationYear: Number(graduationYear),
        idCardDocumentUrl,
      });

      updateUser({
        studentIdNumber,
        collegeName,
        department,
        graduationYear: Number(graduationYear),
      });

      setSubmitted(true);
      addToast({
        type: 'success',
        title: 'Application Submitted!',
        message: 'Your student credentials have been sent to the Executive Council for verification.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.response?.data?.message || 'Could not submit student verification',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStudentVerificationOpen(false);
    setSubmitted(false);
  };

  const isAlreadyVerified = !!(user?.isStudentVerified || user?.studentApplication?.status === 'APPROVED');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-black/10 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-black/10 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/20 text-black border border-black/10 flex items-center justify-center font-bold">
              <UserCheck className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">Student Verification Application</h3>
              <p className="text-xs text-[#555555]">
                {isAlreadyVerified
                  ? 'Your student credentials have been confirmed by the President'
                  : 'Verify college enrollment for member pricing & perks'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-black hover:bg-black/5 border border-black/10 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {isAlreadyVerified ? (
            <div className="text-center space-y-4 py-6">
              <div className="w-14 h-14 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-black">Student ID Verified & Approved!</h4>
              <p className="text-xs text-[#555555] leading-relaxed max-w-md mx-auto">
                Your student identity card is verified by the President. Your digital student pass is active, granting you exclusive member discounts.
              </p>
              <div className="pt-2">
                <button
                  onClick={handleClose}
                  className="py-2.5 px-6 rounded-full bg-black hover:bg-black/80 text-white text-xs font-bold transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          ) : submitted ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-green-mid/20 border border-green-mid/30 text-green-mid mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-black">Application Under Review</h4>
              <p className="text-xs text-[#555555] leading-relaxed max-w-md mx-auto">
                Your student ID has been queued in the <strong>President's Verification Review Queue</strong>.
                Once approved, you will be notified to activate your official Skyline Member Pass.
              </p>
              <div className="pt-2 flex gap-3">
                <button
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-full bg-white hover:bg-black/5 text-black text-xs font-semibold border border-black/15 transition-all"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleClose();
                    setMembershipPlanModalOpen(true);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-accent hover:bg-accent/90 text-black text-xs font-bold border border-black/15 transition-all"
                >
                  Preview Membership Plans
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 rounded-xl bg-accent/10 border border-black/10 text-xs text-black flex items-center gap-2.5">
                <Award className="w-4 h-4 text-black shrink-0" />
                <span className="font-medium">
                  Verified students unlock 20% discounts on all flagship conferences and hackathons.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  University Roll Number / Student Registration No. (SRN)
                </label>
                <input
                  type="text"
                  required
                  value={studentIdNumber}
                  onChange={(e) => setStudentIdNumber(e.target.value)}
                  placeholder="2022BCSE1049"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black font-mono uppercase focus:outline-none focus:border-black transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">College / University Name</label>
                <input
                  type="text"
                  required
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="Skyline Institute of Technology"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Department / Branch</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Computer Science & Engineering"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">Graduation Year</label>
                  <input
                    type="number"
                    required
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(Number(e.target.value))}
                    min="2024"
                    max="2030"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                  />
                </div>
              </div>

              {/* ID Card File Upload Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-black">
                    Student Photo ID Card
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowUrlFallback(!showUrlFallback)}
                    className="text-[11px] text-accent hover:underline flex items-center gap-1 font-medium"
                  >
                    <LinkIcon className="w-3 h-3" />
                    {showUrlFallback ? 'Upload File Instead' : 'Enter URL Instead'}
                  </button>
                </div>

                {!showUrlFallback ? (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {idCardDocumentUrl ? (
                      <div className="p-3.5 rounded-xl border border-black/15 bg-slate-50/80 flex items-center justify-between gap-3 shadow-2xs">
                        <div className="flex items-center gap-3 overflow-hidden min-w-0">
                          <div className="w-12 h-12 rounded-lg bg-white overflow-hidden shrink-0 border border-black/15 flex items-center justify-center shadow-2xs">
                            {idCardDocumentUrl.includes('.pdf') ? (
                              <FileText className="w-6 h-6 text-black" />
                            ) : (
                              <img
                                src={idCardDocumentUrl}
                                alt="ID Preview"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-black truncate">
                              {uploadedFileName || 'Photo ID Card Attached'}
                            </p>
                            <p className="text-[10px] text-emerald-700 font-mono font-bold flex items-center gap-1 mt-0.5">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Ready for Review
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="px-2.5 py-1 text-xs font-bold text-black bg-white border border-black/15 rounded-lg hover:bg-black hover:text-white transition-all shadow-2xs"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIdCardDocumentUrl('');
                              setUploadedFileName(null);
                            }}
                            className="p-1.5 text-slate-500 hover:text-rose-600 border border-black/10 rounded-lg bg-white hover:bg-rose-50 transition-all shadow-2xs"
                            title="Remove attached file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                          uploading
                            ? 'border-black bg-slate-100'
                            : 'border-slate-300 hover:border-black bg-slate-50/50 hover:bg-slate-100/50'
                        }`}
                      >
                        {uploading ? (
                          <div className="flex flex-col items-center gap-2 py-2">
                            <RotateCw className="w-5 h-5 animate-spin text-black" />
                            <p className="text-xs font-bold text-black">Uploading ID Card document...</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 py-1">
                            <div className="w-9 h-9 rounded-xl border border-black/15 bg-white flex items-center justify-center text-black shadow-2xs">
                              <Upload className="w-4 h-4 text-black" />
                            </div>
                            <p className="text-xs font-bold text-black">
                              Click to upload or drag &amp; drop student ID
                            </p>
                            <p className="text-[10px] text-[#777777] font-mono mt-0.5">
                              PNG, JPG, WebP, or PDF up to 10MB
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      required
                      value={idCardDocumentUrl}
                      onChange={(e) => setIdCardDocumentUrl(e.target.value)}
                      placeholder="https://cloud.skylineorg.edu/id-cards/photo.jpg"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 text-xs text-black focus:outline-none focus:border-black transition-colors"
                    />
                    <p className="text-[10px] text-[#555555] mt-1">
                      Direct HTTPS link to your photo ID document
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || uploading || !idCardDocumentUrl}
                className="w-full py-3 rounded-full bg-accent hover:bg-accent/90 text-black font-bold text-xs border border-black/15 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Submit ID for Executive Verification
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
