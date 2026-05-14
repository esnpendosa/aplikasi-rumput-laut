import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const sanitizedUsername = email.trim().toLowerCase().replace(/\s+/g, '');
      const internalEmail = sanitizedUsername.includes('@') ? sanitizedUsername : `${sanitizedUsername}@kmp.com`;
      await signInWithEmailAndPassword(auth, internalEmail, password.trim());
      navigate('/');
    } catch (error) {
      console.error("Login Error:", error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        alert("Username atau Password salah. Silakan periksa kembali.");
      } else if (error.code === 'auth/invalid-email') {
        alert("Format Username tidak valid.");
      } else {
        alert(`Gagal masuk: ${error.message || "Pastikan koneksi internet aktif."}`);
      }
    }
    setLoading(false);
  };

  return (
    <div className="fade-up min-h-screen bg-[#fdfcff] flex flex-col items-center justify-center p-8">
      {/* Logos */}
      <div className="flex flex-col items-center gap-6 mb-12">
         <div className="flex gap-5 items-center">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center p-3 shadow-xl border border-gray-50 overflow-hidden">
               <img src="/logo-upk.png" alt="UPK Logo" className="w-full h-full object-contain" />
            </div>
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center p-3 shadow-xl border border-gray-100 overflow-hidden">
               <img src="/logo-koperasi.png" alt="Koperasi Logo" className="w-full h-full object-contain" />
            </div>
         </div>
         <div className="h-1 w-12 bg-[#001e2c]/10 rounded-full"></div>
      </div>

      <div className="w-full max-w-md">
        <h1 className="display-large text-[#001e2c] mb-2 text-center">Selamat Datang</h1>
        <p className="body-medium text-gray-500 text-center mb-10">Masuk ke Sistem Manajemen Rumput Laut</p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="label-small text-gray-400">USERNAME ATAU NO. HP</label>
            <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
              <span className="material-symbols-outlined md-icon text-gray-400">person_pin</span>
              <input 
                type="text" 
                placeholder="Masukkan Nama atau No. HP"
                className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="label-small text-gray-400">PASSWORD</label>
            <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
              <span className="material-symbols-outlined md-icon text-gray-400">lock</span>
              <input 
                type="password" 
                placeholder="••••••••"
                className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" title="Lupa Password" className="label-small text-[#006492] font-black hover:underline">Lupa Password?</Link>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#001e2c] text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all mt-4 disabled:opacity-50"
          >
            {loading ? 'MEMPROSES...' : 'MASUK SEKARANG'}
          </button>
        </form>

        <p className="mt-10 text-center body-medium text-gray-400">
          Belum punya akun? <Link to="/register" className="text-[#006492] font-black hover:underline">Daftar disini</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
