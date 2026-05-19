import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth, firebaseConfig } from '../firebase';
import { collection, query, onSnapshot, doc, deleteDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

const Members = ({ onMenuClick, user }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Data form disamakan dengan Register.jsx
  const [formData, setFormData] = useState({ 
    displayName: '', 
    email: '', 
    password: '',
    role: 'Petani' 
  });

  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setMembers(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Hapus ${name} dari koperasi?`)) {
      try {
        await deleteDoc(doc(db, "users", id));
        alert("Berhasil dihapus.");
      } catch (error) {
        alert("Gagal menghapus.");
      }
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!formData.displayName || !formData.email || !formData.password) {
        alert("Harap lengkapi Nama, Username, dan Password.");
        return;
    }

    setSubmitting(true);
    let secondaryApp;
    try {
      // Menyamakan logika sanitasi dengan Register.jsx
      const sanitizedUsername = formData.email.trim().toLowerCase().replace(/\s+/g, '');
      const internalEmail = sanitizedUsername.includes('@') ? sanitizedUsername : `${sanitizedUsername}@kmp.com`;

      // 1. Inisialisasi Firebase App sekunder untuk membuat user baru di Firebase Authentication
      // Menggunakan nama unik berbasis timestamp agar tidak bentrok dengan inisialisasi sebelumnya
      const appName = `SecondaryApp-${Date.now()}`;
      secondaryApp = initializeApp(firebaseConfig, appName);
      const secondaryAuth = getAuth(secondaryApp);

      // 2. Daftarkan di Firebase Authentication
      const authResult = await createUserWithEmailAndPassword(secondaryAuth, internalEmail, formData.password);
      const newUserId = authResult.user.uid;

      // 3. Simpan dokumen profil di Firestore menggunakan UID dari Authentication
      await setDoc(doc(db, "users", newUserId), {
        displayName: formData.displayName,
        email: internalEmail,
        role: formData.role,
        isManuallyAdded: true, // Penanda bahwa ini dibuat admin
        createdAt: serverTimestamp()
      });

      alert(`Berhasil! Berikan data ini ke ${formData.displayName}:\n\nUser: ${sanitizedUsername}\nPass: ${formData.password}`);
      setShowAddModal(false);
      setFormData({ displayName: '', email: '', password: '', role: 'Petani' });
    } catch (error) {
      console.error(error);
      alert(`Gagal menambahkan anggota: ${error.message}`);
    } finally {
      // 4. Hapus instance sekunder untuk mencegah memory leak
      if (secondaryApp) {
        try {
          await secondaryApp.delete();
        } catch (err) {
          console.warn("Gagal membersihkan secondaryApp:", err);
        }
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={onMenuClick} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-4">
          <span className="material-symbols-outlined md-icon text-gray-700">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Manajemen Anggota</h1>
      </header>

      <main className="p-6">
        <div className="mb-10 px-2 flex justify-between items-end">
           <div>
              <h2 className="display-large text-[#001e2c]">Daftar Anggota</h2>
              <p className="body-medium text-gray-400 font-medium mt-1 uppercase tracking-widest text-[10px]">Total {members.length} Orang Terdaftar</p>
           </div>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-20 text-gray-300 font-black uppercase text-[10px] tracking-widest">Sinkronisasi...</div>
          ) : members.length > 0 ? (
            members.map(member => (
              <div key={member.id} className="md-card !p-5 flex items-center gap-4 border-gray-100 bg-white hover:border-blue-100 transition-all">
                 <div className="w-12 h-12 rounded-2xl bg-[#001e2c] text-white flex items-center justify-center font-black text-lg">
                    {member.displayName?.charAt(0).toUpperCase() || 'P'}
                 </div>
                 <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-black text-gray-900 truncate">{member.displayName || 'Tanpa Nama'}</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider truncate">
                        {member.role || 'Petani'} • {member.email?.split('@')[0]}
                    </p>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${member.role === 'Pengurus' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                    {user?.role === 'Pengurus' && (
                      <button 
                        onClick={() => handleDelete(member.id, member.displayName)}
                        className="w-10 h-10 flex items-center justify-center text-red-100 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                         <span className="material-symbols-outlined !text-xl">delete</span>
                      </button>
                    )}
                 </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-gray-50 rounded-[40px] text-gray-400 text-xs italic">
              Belum ada anggota terdaftar.
            </div>
          )}
        </div>

        {/* FAB Button - Only for Pengurus */}
        {user?.role === 'Pengurus' && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="fixed bottom-24 right-6 w-16 h-16 bg-[#001e2c] text-white rounded-[24px] shadow-2xl flex items-center justify-center active:scale-90 transition-all z-40"
          >
             <span className="material-symbols-outlined !text-3xl">person_add</span>
          </button>
        )}

        {/* Modal "Kembaran" Register.jsx */}
        {showAddModal && (
          <div className="fixed inset-0 bg-[#001e2c]/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
            <div className="bg-white w-full max-w-md rounded-t-[48px] sm:rounded-[48px] p-8 shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
               <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#006492] font-black">how_to_reg</span>
                    <h3 className="text-2xl font-black text-[#001e2c]">Daftarkan Anggota</h3>
                  </div>
                  <button onClick={() => setShowAddModal(false)} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                     <span className="material-symbols-outlined">close</span>
                  </button>
               </div>
               
               <form onSubmit={handleAddMember} className="space-y-6">
                  {/* Nama Lengkap */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Nama Lengkap</label>
                    <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
                      <span className="material-symbols-outlined text-gray-400">person</span>
                      <input 
                        type="text" 
                        className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                        placeholder="Nama Petani"
                        value={formData.displayName}
                        onChange={e => setFormData({...formData, displayName: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  {/* Username/HP */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Username / No. HP</label>
                    <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
                      <span className="material-symbols-outlined text-gray-400">person_pin</span>
                      <input 
                        type="text" 
                        className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                        placeholder="Contoh: budi123"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Password Sementara</label>
                    <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4 border border-transparent focus-within:border-[#006492] transition-all">
                      <span className="material-symbols-outlined text-gray-400">lock</span>
                      <input 
                        type="password" 
                        className="bg-transparent border-none outline-none flex-1 font-bold text-[#001e2c]"
                        placeholder="Minimal 6 karakter"
                        value={formData.password}
                        onChange={e => setFormData({...formData, password: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  {/* Role Selection */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Pilih Peran</label>
                    <div className="grid grid-cols-2 gap-4">
                       {['Petani', 'Pengurus'].map(role => (
                         <button 
                           key={role}
                           type="button"
                           onClick={() => setFormData({...formData, role: role})}
                           className={`py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                             formData.role === role ? 'bg-[#001e2c] text-white shadow-xl' : 'bg-white text-gray-400 border border-gray-100'
                           }`}
                         >
                           {role}
                         </button>
                       ))}
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#001e2c] text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-2xl mt-4 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {submitting ? 'MENDAFTARKAN...' : 'DAFTARKAN SEKARANG'}
                  </button>
               </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Members;
