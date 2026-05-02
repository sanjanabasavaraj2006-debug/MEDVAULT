import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { motion } from 'motion/react';
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, storage } from '../../lib/firebase';
import { useAuth } from '../../hooks/useAuth';
import { AlertCircle, CheckCircle2, ChevronLeft, FileUp, Loader2 } from 'lucide-react';
import { RecordType } from '../../types';

export default function PatientUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<RecordType>('prescription');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 10 * 1024 * 1024) { // 10MB Limit
        setError("File size should be less than 10MB");
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file || !user) return;

    setIsUploading(true);
    setError(null);

    try {
      const storageRef = ref(storage, `records/${user.uid}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (err) => {
          console.error(err);
          setError("Failed to upload file. Please try again.");
          setIsUploading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          await addDoc(collection(db, 'records'), {
            patientId: user.uid,
            fileURL: downloadURL,
            fileName: file.name,
            type: type,
            createdAt: serverTimestamp()
          });

          setIsUploading(false);
          navigate('/patient/timeline');
        }
      );
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto pb-10">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-400 hover:text-blue-600 transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Upload Record</h1>
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-4 ml-1">Archive Entry Type</label>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setType('prescription')}
            className={`py-4 rounded-2xl font-extrabold text-xs tracking-widest uppercase transition-all border-2 ${
              type === 'prescription' 
                ? 'bg-blue-50 border-blue-600 text-blue-700' 
                : 'bg-slate-50 border-transparent text-slate-400'
            }`}
          >
            Prescription
          </button>
          <button
            onClick={() => setType('report')}
            className={`py-4 rounded-2xl font-extrabold text-xs tracking-widest uppercase transition-all border-2 ${
              type === 'report' 
                ? 'bg-blue-50 border-blue-600 text-blue-700' 
                : 'bg-slate-50 border-transparent text-slate-400'
            }`}
          >
            Medical Report
          </button>
        </div>

        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-[2rem] p-12 flex flex-col items-center justify-center transition-all cursor-pointer ${
            file ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,image/*"
          />
          
          {file ? (
            <>
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-100">
                <CheckCircle2 size={32} />
              </div>
              <p className="text-slate-900 font-extrabold text-center line-clamp-1 px-4">{file.name}</p>
              <button 
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
                className="mt-2 text-[10px] text-blue-600 font-extrabold uppercase tracking-widest hover:underline"
              >
                Reset Selection
              </button>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-200 mb-4 shadow-sm">
                <FileUp size={32} />
              </div>
              <p className="text-slate-500 font-extrabold text-sm tracking-tight text-center uppercase tracking-widest opacity-60">Tap to capture <br/>or select PDF</p>
            </>
          )}
        </div>

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-xs font-bold uppercase tracking-wider">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {isUploading && (
          <div className="mt-8 space-y-3">
            <div className="flex justify-between text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">
              <span>Vaulting File</span>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-300" 
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="w-full bg-blue-600 text-white font-extrabold py-5 rounded-2xl transition-all shadow-xl shadow-blue-200 active:scale-[0.98] mt-10 disabled:opacity-50 disabled:shadow-none text-lg tracking-tight"
        >
          {isUploading ? (
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="animate-spin" size={24} />
              Secure Uploading...
            </div>
          ) : (
            'Store in MedVault'
          )}
        </button>
      </div>
    </div>
  );
}
