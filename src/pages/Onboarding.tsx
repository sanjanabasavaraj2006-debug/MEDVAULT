import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { db } from '../lib/firebase';
import { useAuth, handleFirestoreError, OperationType } from '../hooks/useAuth';
import { UserRole } from '../types';
import { ArrowRight, Stethoscope, UserIcon } from 'lucide-react';

export default function Onboarding() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const [role, setRole] = useState<UserRole | null>(null);
  const [step, setStep] = useState(1); // 1: Role Selection, 2: Details
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    bloodGroup: '',
    address: '',
    degree: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (profile) return <Navigate to="/" replace />;

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setStep(2);
    setFormData(prev => ({ ...prev, name: user.displayName || '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;

    setIsSubmitting(true);
    try {
      const userProfile = {
        id: user.uid,
        email: user.email!,
        role,
        name: formData.name,
        address: formData.address,
        ...(role === 'patient' ? {
          age: formData.age,
          gender: formData.gender,
          bloodGroup: formData.bloodGroup,
          sharingEnabled: true,
        } : {
          degree: formData.degree,
        })
      };

      await setDoc(doc(db, 'users', user.uid), userProfile);
      await refreshProfile();
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      {step === 1 ? (
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Identity Setup</h1>
            <p className="text-slate-500 font-medium tracking-tight">Tell us your role in the system.</p>
          </div>

          <div className="grid gap-6">
            <button
              onClick={() => handleRoleSelect('patient')}
              className="group flex items-center gap-6 p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:border-blue-500/20 transition-all text-left"
            >
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                <UserIcon size={28} />
              </div>
              <div className="flex-1">
                <h3 className="font-extrabold text-slate-900 text-xl tracking-tight">Patient</h3>
                <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed">Securely maintain and share your medical history.</p>
              </div>
              <ArrowRight className="text-slate-200 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
            </button>

            <button
              onClick={() => handleRoleSelect('doctor')}
              className="group flex items-center gap-6 p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:border-indigo-500/20 transition-all text-left"
            >
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Stethoscope size={28} />
              </div>
              <div className="flex-1">
                <h3 className="font-extrabold text-slate-900 text-xl tracking-tight">Physician</h3>
                <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed">Access diagnostics with encrypted sharing keys.</p>
              </div>
              <ArrowRight className="text-slate-200 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
            </button>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <button
            onClick={() => setStep(1)}
            className="text-[10px] text-blue-600 font-extrabold uppercase tracking-widest mb-8 flex items-center gap-2 hover:translate-x-1 transition-transform"
          >
            ← Back to selection
          </button>

          <div className="mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Profile Details
            </h2>
            <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-wider italic">Role: {role}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 ml-1">Legal Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all outline-none font-medium"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              {role === 'patient' ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 ml-1">Age</label>
                      <input
                        type="number"
                        required
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium"
                        value={formData.age}
                        onChange={e => setFormData({ ...formData, age: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 ml-1">Gender</label>
                      <select
                        required
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium appearance-none"
                        value={formData.gender}
                        onChange={e => setFormData({ ...formData, gender: e.target.value })}
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 ml-1">Blood Group</label>
                    <select
                      required
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium appearance-none"
                      value={formData.bloodGroup}
                      onChange={e => setFormData({ ...formData, bloodGroup: e.target.value })}
                    >
                      <option value="">Select</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 ml-1">Degree/Specialization</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cardiologist"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium"
                    value={formData.degree}
                    onChange={e => setFormData({ ...formData, degree: e.target.value })}
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 ml-1">Address</label>
                <textarea
                  required
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-600 outline-none font-medium h-24 resize-none"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-5 rounded-2xl font-extrabold text-lg shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50 mt-4"
            >
              {isSubmitting ? 'Creating Profile...' : 'Finalize Profile'}
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
}
