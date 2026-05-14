import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { createUserProfile } from '../services/userService';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Petani');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Sanitize username: remove spaces and convert to lowercase
      const sanitizedUsername = email.trim().toLowerCase().replace(/\s+/g, '');
      const internalEmail = sanitizedUsername.includes('@') ? sanitizedUsername : `${sanitizedUsername}@kmp.com`;

      const userCredential = await createUserWithEmailAndPassword(auth, internalEmail, password.trim());
      await updateProfile(userCredential.user, { displayName: name });
      await createUserProfile(userCredential.user.uid, {
        displayName: name,
        email: internalEmail,
        role
      });
      alert("Akun berhasil dibuat!");
      navigate('/');
    } catch (error) {
      console.error("Registration Error:", error);
      if (error.code === 'auth/weak-password') {
        alert("Kata sandi terlalu pendek. Gunakan minimal 6 angka atau huruf.");
      } else if (error.code === 'auth/email-already-in-use') {
        alert("Nama/Nomor ini sudah terdaftar. Silakan gunakan yang lain.");
      } else if (error.code === 'auth/invalid-email') {
        alert("Username tidak valid. Hindari menggunakan simbol aneh.");
      } else {
        alert(`Gagal mendaftar: ${error.message || "Pastikan data diisi dengan benar."}`);
      }
    }
    setLoading(false);
  };

  return (
    <div className="fade-up min-h-screen bg-[#fdfcff] flex flex-col items-center justify-center p-8">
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

      <div className="w-full max-w-md">
        <h1 className="display-large text-[#001e2c] mb-2 text-center">Buat Akun</h1>
        <p className="body-medium text-gray-500 text-center mb-10">Bergabung dengan Petani Rumput Laut</p>

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="space-y-2">
            <label className="label-small text-gray-400">NAMA LENGKAP</label>
            <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
              <span className="material-symbols-outlined md-icon text-gray-400">person</span>
              <input
                type="text"
                placeholder="Budi Santoso"
                className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="label-small text-gray-400">USERNAME ATAU NO. HP</label>
            <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
              <span className="material-symbols-outlined md-icon text-gray-400">person_pin</span>
              <input
                type="text"
                placeholder="Contoh: budi123 atau 0812..."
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
                placeholder="Minimal 6 karakter"
                className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="label-small text-gray-400">PILIH PERAN</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('Petani')}
                className={`py-4 rounded-2xl font-bold transition-all border ${role === 'Petani' ? 'bg-[#001e2c] text-white border-transparent' : 'bg-white text-gray-400 border-gray-100'}`}
              >
                PETANI
              </button>
              <button
                type="button"
                onClick={() => setRole('Pengurus')}
                className={`py-4 rounded-2xl font-bold transition-all border ${role === 'Pengurus' ? 'bg-[#001e2c] text-white border-transparent' : 'bg-white text-gray-400 border-gray-100'}`}
              >
                PENGURUS
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#001e2c] text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all mt-4 disabled:opacity-50"
          >
            {loading ? 'MEMPROSES...' : 'DAFTAR SEKARANG'}
          </button>
        </form>

        <p className="mt-10 text-center body-medium text-gray-400">
          Sudah punya akun? <Link to="/login" className="text-[#006492] font-black hover:underline">Masuk disini</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
