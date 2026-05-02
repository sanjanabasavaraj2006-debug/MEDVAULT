import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { ExternalLink, FileText, Lock, ChevronLeft, User as UserIcon } from 'lucide-react';
import { UserProfile, MedicalRecord } from '../../types';

export default function PatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      setError(null);

      try {
        // Fetch patient profile
        const userRef = doc(db, 'users', id);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          setError("Patient not found.");
          setLoading(false);
          return;
        }

        const userData = userSnap.data() as UserProfile;
        
        // Security check done by Firestore rules, but we check here for UI
        if (!userData.sharingEnabled) {
          setError("Access Denied. This patient has disabled data sharing.");
          setLoading(false);
          return;
        }

        setPatient(userData);

        // Fetch records
        const recordsRef = collection(db, 'records');
        const q = query(
          recordsRef,
          where('patientId', '==', id),
          orderBy('createdAt', 'desc')
        );
        const recordsSnap = await getDocs(q);
        const recordsData = recordsSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as MedicalRecord[];

        setRecords(recordsData);
      } catch (err: any) {
        console.error(err);
        if (err.message.includes('permission-denied')) {
          setError("Access Denied. You don't have permission to view this data.");
        } else {
          setError("Something went wrong while fetching data.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        <p className="text-gray-500 font-medium">Verifying credentials & fetching records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-10">
        <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-red-500">
            <Lock size={40} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-500 mb-8 px-4">{error}</p>
          <button
            onClick={() => navigate('/doctor/dashboard')}
            className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
          >
            <ChevronLeft size={20} />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto pb-10">
      <header className="bg-slate-900 -mx-6 px-6 pt-10 pb-12 rounded-b-[4rem] mb-12 shadow-2xl relative overflow-hidden">
        {/* Abstract background graphics */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-8">
            <button 
              onClick={() => navigate('/doctor/dashboard')}
              className="p-3 bg-white/10 hover:bg-white/20 transition-all rounded-2xl text-white backdrop-blur-md border border-white/10"
            >
              <ChevronLeft size={24} />
            </button>
            <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl rotate-3">
              <UserIcon size={32} />
            </div>
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{patient?.name}</h1>
              <span className="px-3 py-1 bg-blue-600/20 text-blue-400 text-[10px] font-extrabold uppercase tracking-widest rounded-full border border-blue-600/30">Verified Record</span>
            </div>
            <p className="text-slate-400 font-medium tracking-tight">Patient Case: {id}</p>
          </div>
        </div>
      </header>

      <div className="space-y-12">
        <section className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-wrap gap-8 items-center justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                <UserIcon size={24} />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none mb-1">Vitals Info</p>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900">{patient?.age}y</span>
                  <span className="w-1 h-1 rounded-full bg-slate-200" />
                  <span className="font-extrabold text-slate-900">{patient?.gender}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="h-10 w-px bg-slate-100 hidden sm:block" />

          <div className="space-y-1">
            <p className="text-[10px] font-extrabold text-red-500 uppercase tracking-widest mb-1 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Blood System
            </p>
            <p className="font-black text-slate-900 text-3xl leading-none">{patient?.bloodGroup}</p>
          </div>
        </section>

        {/* Record statistics */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
            <p className="text-4xl font-black text-blue-600 mb-2 leading-none">
              {records.filter(r => r.type === 'prescription').length}
            </p>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Prescriptions</p>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
            <p className="text-4xl font-black text-indigo-600 mb-2 leading-none">
              {records.filter(r => r.type === 'report').length}
            </p>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Reports</p>
          </div>
        </div>

        <section className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Archive Explorer</h2>
            <div className="flex items-center gap-2 text-slate-400 text-[10px] font-extrabold uppercase tracking-widest">
              Chronological View
            </div>
          </div>

          {records.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-200 mx-auto mb-4 shadow-sm">
                <FileText size={32} />
              </div>
              <p className="text-slate-400 font-extrabold text-xs uppercase tracking-widest">Empty Clinical History</p>
            </div>
          ) : (
            <div className="relative pl-8 space-y-10 timeline-line">
              {records.map((record, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={record.id} 
                  className="relative group whitespace-normal"
                >
                  <div className="absolute -left-[45px] top-6 w-8 h-8 bg-white border-4 border-blue-600 rounded-full z-10 shadow-lg group-hover:scale-110 transition-transform" />
                  
                  <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/40 border border-slate-100 group-hover:border-blue-200 transition-all">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full ${
                            record.type === 'prescription' 
                              ? 'bg-blue-100 text-blue-700' 
                              : 'bg-indigo-100 text-indigo-700'
                          }`}>
                            {record.type}
                          </span>
                          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest italic opacity-60">
                            {record.createdAt?.toDate().toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-xl font-extrabold text-slate-900 tracking-tight leading-tight">{record.fileName}</h3>
                      </div>
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-600 transition-colors">
                        <FileText size={24} />
                      </div>
                    </div>
                    
                    <a
                      href={record.fileURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-2xl font-extrabold text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-[0.98]"
                    >
                      Open Document
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
