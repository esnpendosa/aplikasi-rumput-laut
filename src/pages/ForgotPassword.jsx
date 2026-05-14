import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      alert("Email pemulihan kata sandi telah dikirim. Periksa kotak masuk Anda.");
      navigate('/login');
    } catch (error) {
      alert("Gagal mengirim email pemulihan. Pastikan email terdaftar.");
    }
    setLoading(false);
  };

  return (
    <div className="fade-up min-h-screen bg-[#fdfcff] flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <button onClick={() => navigate('/login')} className="mb-8 flex items-center gap-2 label-small text-gray-400 font-black hover:text-[#001e2c]">
          <span className="material-symbols-outlined !text-sm">arrow_back</span> KEMBALI KE LOGIN
        </button>

        {/* Logos */}
        <div className="flex flex-col items-center gap-4 mb-8">
           <div className="flex gap-4 items-center">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center p-2 shadow-xl border border-gray-50 overflow-hidden">
                 <img src="/logo-upk.png" alt="UPK Logo" className="w-full h-full object-contain" />
              </div>
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center p-2 shadow-xl border border-gray-100 overflow-hidden">
                 <img src="/logo-koperasi.png" alt="Koperasi Logo" className="w-full h-full object-contain" />
              </div>
           </div>
        </div>

        <h1 className="display-large text-[#001e2c] mb-2 text-center">Lupa Password</h1>
        <p className="body-medium text-gray-500 text-center mb-10">Masukkan email Anda untuk memulihkan akses akun.</p>

        <form onSubmit={handleReset} className="space-y-6">
          <div className="space-y-2">
            <label className="label-small text-gray-400">EMAIL TERDAFTAR</label>
            <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
              <span className="material-symbols-outlined md-icon text-gray-400">mail</span>
              <input 
                type="email" 
                placeholder="email@example.com"
                className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#001e2c] text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all mt-4 disabled:opacity-50"
          >
            {loading ? 'MEMPROSES...' : 'KIRIM EMAIL PEMULIHAN'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
