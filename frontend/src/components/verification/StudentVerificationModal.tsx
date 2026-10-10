import React, { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/api';
import { X, UserCheck, CheckCircle2, RotateCw, FileText, Building, Award } from 'lucide-react';

export const StudentVerificationModal: React.FC = () => {
  const { studentVerificationOpen, setStudentVerificationOpen, addToast, setMembershipPlanModalOpen } = useUIStore();
  const { user, updateUser } = useAuthStore();

  const [studentIdNumber, setStudentIdNumber] = useState(user?.studentIdNumber || '');
  const [collegeName, setCollegeName] = useState(user?.collegeName || 'Skyline Institute of Technology');
  const [department, setDepartment] = useState(user?.department || 'Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || 2026);
  const [idCardDocumentUrl, setIdCardDocumentUrl] = useState('https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!studentVerificationOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/verification/student/apply', {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="relative w-full max-w-lg bg-white rounded-xl border border-black overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-black bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#6ca2fc] text-black border border-black flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black">Student Verification Application</h3>
              <p className="text-xs text-[#555555]">Verify college enrollment for member pricing & perks</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full text-black hover:bg-black hover:text-white border border-black transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {submitted ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-[#74ad00]/20 border border-black text-black mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-[#74ad00]" />
              </div>
              <h4 className="text-base font-bold text-black">Application Under Review</h4>
              <p className="text-xs text-[#555555] leading-relaxed">
                Your student ID is queued in the <strong>President's Verification Review Queue</strong>.
                Once approved, you will be invited to pick a membership plan and activate your Member Pass.
              </p>
              <div className="pt-2 flex gap-2">
                <button
                  onClick={handleClose}
                  className="flex-1 py-2.5 rounded-full bg-white hover:bg-black hover:text-white text-black text-xs font-semibold border border-black transition-all"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleClose();
                    setMembershipPlanModalOpen(true);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black text-xs font-bold border border-black transition-all"
                >
                  Preview Membership Plans
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-black text-xs text-black flex items-center gap-2">
                <Award className="w-4 h-4 text-black shrink-0" />
                <span>Verified members receive 20% discounts on all flagship conferences and hackathons.</span>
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
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black font-mono uppercase focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">College / University Name</label>
                <input
                  type="text"
                  required
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="Apex Institute of Technology"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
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
                    placeholder="Computer Science"
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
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
                    className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black mb-1">
                  Student Photo ID Card (Image URL or Document)
                </label>
                <input
                  type="url"
                  required
                  value={idCardDocumentUrl}
                  onChange={(e) => setIdCardDocumentUrl(e.target.value)}
                  placeholder="https://cloud.skylineorg.edu/id-cards/photo.jpg"
                  className="w-full px-3 py-2 rounded-lg border border-black text-xs text-black focus:outline-none"
                />
                <p className="text-[10px] text-[#555555] mt-1">
                  Upload an image showing your photo, college seal, and active academic year.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-[#6ca2fc] hover:bg-black hover:text-white text-black font-bold text-xs border border-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <RotateCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Submit for Executive Review
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
