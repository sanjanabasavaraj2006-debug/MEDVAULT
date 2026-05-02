import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, QrCode, Users, ArrowRight, X, Camera, Zap } from 'lucide-react';
import { Scanner } from '@yudiel/react-qr-scanner';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  const handleScan = (text: string) => {
    if (text) {
      // Logic to extract ID from URL if it's a full URL, or just use the text
      let id = text;
      if (text.includes('/doctor/patient/')) {
        id = text.split('/doctor/patient/').pop() || '';
      }
      if (id) {
        setShowScanner(false);
        navigate(`/doctor/patient/${id}`);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-8 pb-10 px-4">
      <div className="space-y-2 mt-6">
        <div className="flex items-center gap-2 text-blue-600">
          <Zap size={18} className="fill-current" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Live Clinical Suite</span>
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none italic">Clinical<br/>Portal</h1>
        <p className="text-slate-400 font-medium tracking-tight text-sm">Secure record retrieval & patient verification.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-blue-100/30 border border-slate-50 relative overflow-hidden"
      >
        {/* Decorative element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50"></div>
        
        <div className="relative z-10">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-8 shadow-xl shadow-blue-200">
            <Search size={32} />
          </div>
          
          <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">System Retrieval</h2>
          <p className="text-sm font-medium text-slate-400 mb-8 leading-relaxed italic opacity-70">
            Enter the unique authorization key or initiate a digital handshake via cross-optical scanning.
          </p>

          <form onSubmit={handleSearch} className="space-y-6">
            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors">
                <Users size={20} />
              </div>
              <input
                type="text"
                placeholder="Authorization Key (ID)"
                className="w-full pl-14 pr-5 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-bold text-lg shadow-inner"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={!patientId.trim()}
              className="w-full bg-slate-900 text-white font-extrabold py-5 rounded-2xl shadow-xl shadow-slate-200 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3 text-lg group"
            >
              Access Secure Archive
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="relative flex items-center py-10">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-[10px] font-black text-slate-200 uppercase tracking-[0.2em]">Optical Relay</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          <button 
            onClick={() => setShowScanner(true)}
            className="w-full group flex items-center gap-6 p-6 bg-blue-50 rounded-[2rem] border-2 border-transparent hover:border-blue-200 transition-all text-left shadow-sm hover:shadow-md"
          >
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Camera size={28} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest mb-1">Optical Sync</p>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Scan Patient QR</h3>
            </div>
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2.5rem] shadow-xl shadow-blue-200 flex items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8 blur-2xl"></div>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white backdrop-blur-md border border-white/20">
            <Users size={28} />
          </div>
          <div className="flex-1 relative z-10">
            <p className="text-white font-black uppercase tracking-widest text-[10px] leading-none mb-1">Compliance Engine</p>
            <p className="text-blue-50 text-xs font-medium leading-relaxed opacity-90">Session verification automatically expires after clinical closure.</p>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <AnimatePresence>
        {showScanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[100] flex flex-col items-center justify-center p-6"
          >
            <div className="w-full max-w-sm space-y-8">
              <div className="flex items-center justify-between text-white">
                <div>
                  <h3 className="text-2xl font-black tracking-tight">QR Scanner</h3>
                  <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Alignment Window</p>
                </div>
                <button 
                  onClick={() => setShowScanner(false)}
                  className="p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="aspect-square w-full bg-black rounded-[2.5rem] overflow-hidden border-4 border-white/20 relative shadow-2xl">
                <Scanner
                  onScan={(result) => result[0]?.rawValue && handleScan(result[0].rawValue)}
                  onError={(error: any) => setScannerError(error?.message || 'Camera Error')}
                  allowMultiple={false}
                  styles={{
                    container: { width: '100%', height: '100%' }
                  }}
                />
                <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
                  <div className="w-full h-full border-2 border-blue-500/50 rounded-xl relative">
                    <div className="absolute inset-0 scan-line"></div>
                  </div>
                </div>
              </div>

              {scannerError && (
                <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-2xl text-red-400 text-xs font-bold text-center uppercase tracking-widest leading-relaxed">
                  {scannerError}
                </div>
              )}

              <p className="text-center text-slate-400 text-xs font-medium leading-relaxed opacity-60">
                Position the patient's QR code within the central focus frame to initiate handshake.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
