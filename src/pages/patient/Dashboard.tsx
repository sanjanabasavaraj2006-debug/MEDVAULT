import { doc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';
import { Clock, FilePlus, Share2, ShieldCheck, ShieldOff, Bell, ArrowRight, Heart, Activity, QrCode } from 'lucide-react';

export default function PatientDashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const toggleSharing = async () => {
    if (!profile || isUpdating) return;
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, 'users', profile.id), {
        sharingEnabled: !profile.sharingEnabled
      });
      await refreshProfile();
    } catch (error) {
      console.error('Error updating sharing:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!profile) return null;

  const patientUrl = `${window.location.origin}/doctor/patient/${profile.id}`;

  const reminders = [
    { id: 1, title: 'Drink Water', time: '10:00 AM', icon: <Activity className="text-blue-500" size={18} /> },
    { id: 2, title: 'Check Vitamin D', time: 'Every Monday', icon: <Heart className="text-pink-500" size={18} /> },
  ];

  return (
    <div className="space-y-8 max-w-md mx-auto pb-24 px-4 overflow-x-hidden">
      {/* Dynamic Header with Status */}
      <div className="pt-6">
        <div className="flex items-center justify-between mb-2">
          <div className="space-y-1">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">MedVault</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Biometric Ledger Active</p>
          </div>
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-3 h-3 rounded-full ${profile.sharingEnabled ? 'bg-green-500' : 'bg-slate-300'}`}
          />
        </div>
      </div>

      {/* High Contrast Profile Card */}
      <section className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200 text-white overflow-hidden relative group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/30 rounded-full -mr-24 -mt-24 blur-3xl opacity-50 group-hover:opacity-80 transition-opacity"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-600/20 rounded-full -ml-24 -mb-24 blur-3xl opacity-50 group-hover:opacity-80 transition-opacity"></div>
        
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h2 className="text-3xl font-black tracking-tight">{profile.name.split(' ')[0]}</h2>
              <div className="flex items-center gap-3">
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded-full border border-white/10 uppercase tracking-[0.2em]">{profile.bloodGroup}</span>
                <span className="text-[10px] bg-white/10 px-2 py-1 rounded-full border border-white/10 uppercase tracking-[0.2em]">AGE {profile.age}</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-[1.25rem] border border-white/20 flex items-center justify-center shadow-xl rotate-3">
              <Heart className="text-blue-400 fill-current" size={28} />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/5 hover:border-white/20 transition-all cursor-default">
              <p className="text-[8px] font-black text-white/50 uppercase tracking-widest mb-1 leading-none">Security Key</p>
              <p className="text-xs font-mono font-bold text-blue-400 truncate tracking-tight">{profile.id.slice(0, 12)}...</p>
            </div>
            <button 
              onClick={() => setShowQR(true)}
              className="bg-blue-600 hover:bg-blue-500 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-lg shadow-blue-900/40"
            >
              <QrCode size={16} />
              Optics
            </button>
          </div>
        </div>
      </section>

      {/* Main Dashboard Content */}
      <div className="space-y-8">
        {/* Reminders Bubble List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none italic uppercase tracking-widest opacity-80">Reminders</h3>
            <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Live View</span>
          </div>
          
          <div className="space-y-3">
            <AnimatePresence>
              {reminders.map((rem, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={rem.id}
                  className="bg-white p-5 rounded-[1.75rem] shadow-sm border border-slate-100 flex items-center justify-between group hover:border-blue-100 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shadow-inner group-hover:bg-white transition-colors">
                      {rem.icon}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm tracking-tight">{rem.title}</h4>
                      <div className="flex items-center gap-2">
                        <Clock size={10} className="text-slate-400" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{rem.time}</p>
                      </div>
                    </div>
                  </div>
                  <button className="p-2 text-slate-200 hover:text-blue-500 transition-colors">
                    <Bell size={18} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* Action Blocks */}
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none italic uppercase tracking-widest opacity-80">Privacy Layer</h3>
              <p className="text-xs font-medium text-slate-400 leading-none">Controlled External Access</p>
            </div>
            <button
              onClick={toggleSharing}
              disabled={isUpdating}
              className={`relative w-16 h-8 rounded-full p-1.5 transition-all duration-500 shadow-inner ${
                profile.sharingEnabled ? 'bg-blue-600 shadow-blue-200' : 'bg-slate-200'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow-lg transition-all duration-500 transform ${
                profile.sharingEnabled ? 'translate-x-8' : 'translate-x-0 rotate-45'
              }`} />
            </button>
          </div>

          <div className="flex gap-4">
            <Link
              to="/patient/upload"
              className="flex-1 bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-blue-200 flex flex-col items-center gap-4 transition-all hover:scale-[1.02] active:scale-95 group relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-24 h-24 bg-white/20 rounded-full blur-2xl -ml-12 -mt-12"></div>
              <div className="w-16 h-16 bg-white/20 rounded-[1.5rem] flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform backdrop-blur-md">
                <FilePlus size={32} />
              </div>
              <span className="font-black text-xs uppercase tracking-[0.2em] italic">Archive Entry</span>
            </Link>

            <Link
              to="/patient/timeline"
              className="flex-1 bg-white p-8 rounded-[2.5rem] text-slate-900 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col items-center gap-4 transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-900 shadow-inner group-hover:-rotate-12 transition-transform">
                <Clock size={32} />
              </div>
              <span className="font-black text-xs uppercase tracking-[0.2em] italic text-slate-400">Vault History</span>
            </Link>
          </div>
        </div>
      </div>

      {/* QR Optical Sync Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/90 backdrop-blur-2xl z-[100] flex flex-col items-center justify-center p-8"
          >
            <div className="w-full max-w-sm space-y-10 flex flex-col items-center">
              <div className="w-full flex justify-end">
                <button 
                  onClick={() => setShowQR(false)}
                  className="p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-3xl font-black text-white tracking-tight italic">Optical Sync</h3>
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest opacity-100">Handshake Required</p>
              </div>

              <div className="p-8 bg-white rounded-[4rem] shadow-2xl relative">
                <div className="absolute inset-0 border-[1.5rem] border-slate-50 rounded-[4rem] pointer-events-none"></div>
                <div className={`transition-all duration-1000 ${!profile.sharingEnabled ? 'opacity-5 blur-xl' : 'opacity-100'}`}>
                  <QRCodeSVG value={patientUrl} size={250} />
                </div>
                {!profile.sharingEnabled && (
                  <div className="absolute inset-0 flex items-center justify-center p-12 text-center flex-col gap-4">
                    <ShieldOff className="text-slate-400" size={64} />
                    <p className="text-slate-900 font-extrabold text-xs uppercase tracking-widest">Enable Sharing<br/>to activate optics</p>
                  </div>
                )}
              </div>

              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md max-w-sm w-full">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                    <ShieldCheck size={20} />
                  </div>
                  <p className="text-[10px] text-white/70 font-medium leading-relaxed">Encrypted ledger synchronized. Display this to authorized clinical personnel.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
