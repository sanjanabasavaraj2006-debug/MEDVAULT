import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';
import { ExternalLink, FileText, ChevronLeft, Search } from 'lucide-react';
import { MedicalRecord } from '../../types';

export default function PatientTimeline() {
  const { user } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MedicalRecord[];
      setRecords(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredRecords = records.filter(r => 
    r.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-md mx-auto pb-20">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-400 hover:text-blue-600 transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Medical Timeline</h1>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search prescriptions or reports..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium text-slate-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 grayscale opacity-50">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Records</p>
        </div>
      ) : filteredRecords.length > 0 ? (
        <div className="relative pl-8 timeline-line space-y-8">
          {filteredRecords.map((record, index) => (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              key={record.id}
              className="relative group"
            >
              {/* Timeline Dot */}
              <div className={`absolute -left-[32px] top-1.5 w-4 h-4 rounded-full border-2 border-white shadow-sm transition-colors duration-300 ${
                index === 0 ? 'bg-blue-600' : 'bg-slate-200'
              }`} />
              
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md hover:border-blue-100">
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-extrabold uppercase tracking-[0.15em] ${
                    record.type === 'prescription' ? 'text-blue-600' : 'text-indigo-600'
                  }`}>
                    {record.type}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold tracking-tight">
                    {record.createdAt?.toDate().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-slate-800 mb-1 tracking-tight text-lg">{record.fileName}</h3>
                <p className="text-xs text-slate-400 mb-4 font-medium">Digital Vault Record • Encrypted</p>
                
                <a
                  href={record.fileURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-slate-50 text-slate-600 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all transform active:scale-95"
                >
                  <ExternalLink size={14} />
                  View PDF / Image
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] p-12 text-center border border-slate-100 shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-200">
            <FileText size={32} />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">No records yet</h3>
          <p className="text-sm text-slate-400 mt-2 font-medium">
            Start building your medical history by uploading your first record.
          </p>
          <button
            onClick={() => navigate('/patient/upload')}
            className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
          >
            Upload Now
          </button>
        </div>
      )}
    </div>
  );
}
