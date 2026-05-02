import { signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Shield, Mail, Lock, UserPlus, LogIn, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';

export default function Login() {
  const { user, profile, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  if (loading) return null;
  if (user && profile) return <Navigate to="/" replace />;

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Google Login is not enabled in Firebase Console. Please enable it under Auth -> Sign-in method.');
      } else {
        setError(err.message || 'Login failed');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleManualAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setError(null);
    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password login is not enabled in Firebase Console. Please enable it under Auth -> Sign-in method.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please login instead.');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Invalid email or password.');
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl shadow-blue-100/50 p-8 border border-slate-100"
      >
        <div className="text-center mb-8 space-y-4">
          <div className="flex items-center justify-center space-x-3 text-blue-600">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-xl shadow-blue-200">
              <Shield className="text-white" size={32} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tighter text-slate-900">MedVault</h1>
          </div>
          <p className="text-slate-500 text-lg leading-relaxed font-medium">Portable health records. <br/>Secure and verified.</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold flex items-start gap-3"
          >
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <div className="space-y-6">
          <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all ${
                mode === 'login' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
              }`}
            >
              <LogIn size={14} />
              Login
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all ${
                mode === 'signup' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'
              }`}
            >
              <UserPlus size={14} />
              Sign Up
            </button>
          </div>

          <form onSubmit={handleManualAuth} className="space-y-4">
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-bold"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  placeholder="Password"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-bold"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-slate-900 text-white font-extrabold py-5 rounded-2xl shadow-xl shadow-slate-200 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 group text-lg"
            >
              {isLoggingIn ? (
                <Loader2 className="animate-spin" size={24} />
              ) : (
                <>
                  {mode === 'signup' ? 'Create Secure Vault' : 'Access Your Vault'}
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="relative py-4 flex items-center">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">OR</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 px-6 py-4 rounded-[2rem] font-extrabold text-slate-700 hover:bg-slate-50 hover:border-blue-600/50 shadow-sm transition-all active:scale-95 disabled:opacity-50"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5 grayscale group-hover:grayscale-0" alt="Google" />
            Continue with Google
          </button>
        </div>

        <div className="mt-10 flex items-center space-x-4 text-[10px] font-extrabold text-slate-400 tracking-[0.2em] uppercase justify-center">
          <span>Mobile MVP</span>
          <span className="w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
          <span>Role-Based Auth</span>
        </div>
      </motion.div>

      <p className="mt-8 text-[10px] font-bold text-slate-400 text-center uppercase tracking-widest leading-relaxed max-w-xs">
        {mode === 'signup' 
          ? "Account creation requires valid email verification for high-security medical compliance."
          : "Forgot your password? Please contact system administrator for biometric override."}
      </p>
    </div>
  );
}
