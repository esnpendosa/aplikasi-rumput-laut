import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut, updateProfile, updateEmail } from 'firebase/auth';
import { updateUserProfile } from '../services/userService';

const Profile = ({ user }) => {
  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFAQModalOpen, setIsFAQModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [editData, setEditData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    photoURL: user?.photoURL || ''
  });

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (auth.currentUser) {
        // Sanitize the email
        const sanitizedUsername = editData.email.trim().toLowerCase().replace(/\s+/g, '');
        
        if (!sanitizedUsername) {
          alert('Username / Email tidak boleh kosong!');
          setLoading(false);
          return;
        }

        const targetEmail = sanitizedUsername.includes('@') ? sanitizedUsername : `${sanitizedUsername}@kmp.com`;
        let emailUpdatedInAuth = false;
        let authRestricted = false;

        // Sync with Firebase Authentication if changed
        if (targetEmail !== auth.currentUser.email) {
          try {
            await updateEmail(auth.currentUser, targetEmail);
            emailUpdatedInAuth = true;
          } catch (authError) {
            console.error("Firebase updateEmail error:", authError);
            if (authError.code === 'auth/requires-recent-login') {
              alert('Demi alasan keamanan, silakan Keluar Akun (Logout) lalu masuk kembali sebelum mengubah Username / Email Anda.');
              setLoading(false);
              return;
            } else if (authError.code === 'auth/email-already-in-use') {
              alert('Username / Email ini sudah digunakan oleh pengguna lain! Silakan cari nama lain.');
              setLoading(false);
              return;
            } else if (authError.code === 'auth/invalid-email') {
              alert('Format Username / Email tidak valid!');
              setLoading(false);
              return;
            } else if (authError.code === 'auth/operation-not-allowed') {
              // Firebase Console membatasi perubahan email langsung pada client
              authRestricted = true;
              console.warn("Email change is restricted in Firebase Console settings.");
            } else {
              alert(`Gagal mengubah Username di Auth: ${authError.message}`);
              setLoading(false);
              return;
            }
          }
        }

        const updatedData = {
          ...editData,
          email: (targetEmail !== auth.currentUser.email && authRestricted) ? auth.currentUser.email : targetEmail
        };

        // Simpan data lengkap ke Firestore (lebih fleksibel untuk data besar/foto)
        await updateUserProfile(user.uid, updatedData);

        if (authRestricted) {
          alert('Profil & Biodata berhasil diperbarui!\n\nCatatan: Username login tetap menggunakan yang LAMA karena Firebase Console Anda membatasi perubahan email langsung (Operation Not Allowed).');
        } else {
          alert('Profil berhasil diperbarui!');
        }
        
        setIsEditModalOpen(false);
        // Refresh untuk memuat data terbaru dari Firestore
        window.location.reload();
      }
    } catch (error) {
      alert('Gagal memperbarui profil: ' + error.message);
    }
    setLoading(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for Base64 storage
        alert("Ukuran file terlalu besar. Maksimal 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditData({ ...editData, photoURL: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Apakah Anda yakin ingin keluar?')) {
      try {
        await signOut(auth);
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = '/login';
      } catch (error) {
        console.error("Logout error:", error);
      }
    }
  };

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="mr-4 w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all">
          <span className="material-symbols-outlined md-icon text-gray-700">arrow_back</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Profil Anggota</h1>
      </header>

      <main className="p-8">
        <div className="flex flex-col items-center mb-12">
          <div className="relative mb-6">
            <div className="w-32 h-32 rounded-[40px] border-4 border-white shadow-2xl overflow-hidden">
              <img
                alt="User profile"
                className="w-full h-full object-cover"
                src={user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuCqLbgZboKxOXielQSMRR3FM7ZrThWIFsOlGLENWoyDkWWl9pSoxdF22nwedOkBZzlMoZIBjuH7bcsu48M3Sg1wdjcqkL_uI5Z0ffX_v8CC9fAdTAoQy76yHmvmCplL5zljQcdIz5ftaV2QOBUJhGl2GrM-uWPZuFyQhbtLa4DHYyL6bnushiKyVCwY8hM2kwIdr9jURzCicurY9P2_q-nuYBL1qfXxKGhkzw4e-9tydejeIqvFyeSWknqyZtWVWt5vfKS9ybSsow"}
              />
            </div>
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#006492] text-white rounded-2xl flex items-center justify-center shadow-lg border-2 border-white active:scale-90 transition-transform"
            >
              <span className="material-symbols-outlined md-icon !text-lg">edit</span>
            </button>
          </div>
          <h2 className="display-large text-[#001e2c]">{user?.displayName || 'Petani UPK'}</h2>
          <p className="body-medium text-gray-400 font-bold mt-1">{user?.email}</p>
          <div className={`mt-4 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${user?.role === 'Pengurus' ? 'bg-[#c3e8ff] text-[#001e2c]' : 'bg-[#97f3b5] text-[#00210f]'}`}>
            {user?.role || 'PETANI'} • KOPDES
          </div>
        </div>

        {/* Action Menu */}
        <section className="space-y-4 px-2">
          <h3 className="label-small text-gray-400 mb-6">Pusat Informasi & Akun</h3>
          <div className="md-card !p-0 overflow-hidden border-transparent bg-white shadow-lg">
            <button className="w-full flex items-center gap-5 p-6 hover:bg-gray-50 transition-all border-b border-gray-50 active:bg-gray-100" onClick={() => setIsEditModalOpen(true)}>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#006492] flex items-center justify-center">
                <span className="material-symbols-outlined md-icon">person</span>
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-bold text-gray-900">Detail Personal</div>
                <div className="text-[11px] text-gray-400">Update biodata & kontak</div>
              </div>
              <span className="material-symbols-outlined text-gray-200">chevron_right</span>
            </button>
            <button className="w-full flex items-center gap-5 p-6 hover:bg-gray-50 transition-all border-b border-gray-50 active:bg-gray-100" onClick={() => navigate('/growth')}>
              <div className="w-10 h-10 rounded-xl bg-green-50 text-[#006d3d] flex items-center justify-center">
                <span className="material-symbols-outlined md-icon">auto_graph</span>
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-bold text-gray-900">Performa Budidaya</div>
                <div className="text-[11px] text-gray-400">Analisis hasil panen Anda</div>
              </div>
              <span className="material-symbols-outlined text-gray-200">chevron_right</span>
            </button>
            <button className="w-full flex items-center gap-5 p-6 hover:bg-gray-50 transition-all active:bg-gray-100" onClick={() => setIsFAQModalOpen(true)}>
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <span className="material-symbols-outlined md-icon">support_agent</span>
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-bold text-gray-900">Bantuan & FAQ</div>
                <div className="text-[11px] text-gray-400">Panduan penggunaan aplikasi</div>
              </div>
              <span className="material-symbols-outlined text-gray-200">chevron_right</span>
            </button>
          </div>

          {/* Edit Profile Modal */}
          {isEditModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
              <div className="bg-white w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] p-8 shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-8 sticky top-0 bg-white pb-4 z-10">
                  <h3 className="title-medium text-[#001e2c]">Edit Profil</h3>
                  <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                <form onSubmit={handleUpdateProfile} className="space-y-6 pb-8">
                  <div className="space-y-2">
                    <label className="label-small text-gray-400">NAMA LENGKAP</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 rounded-2xl px-6 py-4 outline-none font-bold text-[#001e2c]"
                      value={editData.displayName}
                      onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label-small text-gray-400">EMAIL / USERNAME</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 rounded-2xl px-6 py-4 outline-none font-bold text-[#001e2c]"
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label-small text-gray-400">GANTI FOTO PROFIL</label>
                    <div className="flex items-center gap-4 bg-gray-50 rounded-2xl px-6 py-4">
                      {editData.photoURL && (
                        <img src={editData.photoURL} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" alt="Preview" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="text-xs font-bold text-[#006492] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-[#006492] file:text-white hover:file:bg-[#001e2c]"
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="label-small text-gray-400">NOMOR HP</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 rounded-2xl px-6 py-4 outline-none font-bold text-[#001e2c]"
                      value={editData.phone}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      placeholder="0812..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="label-small text-gray-400">ALAMAT</label>
                    <textarea
                      className="w-full bg-gray-50 rounded-2xl px-6 py-4 outline-none font-bold text-[#001e2c] h-24"
                      value={editData.address}
                      onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                      placeholder="Alamat lengkap..."
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#001e2c] text-white py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-50"
                  >
                    {loading ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* FAQ Modal */}
          {isFAQModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
              <div className="bg-white w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] p-8 shadow-2xl animate-slide-up max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-8 sticky top-0 bg-white pb-4">
                  <h3 className="title-medium text-[#001e2c]">Pusat Bantuan</h3>
                  <button onClick={() => setIsFAQModalOpen(false)} className="text-gray-400">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                <div className="space-y-8">
                  <div>
                    <h4 className="font-black text-base text-[#006492] mb-2">Cara catat hasil harian:</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">Cukup tekan tombol <span className="font-bold text-[#001e2c]">( + )</span> yang ada di bawah tengah layar. Isi timbangan berat dan panjang rumput laut Anda, lalu klik tombol simpan.</p>
                  </div>
                  <div>
                    <h4 className="font-black text-base text-[#006492] mb-2">Siapa yang bisa lihat catatan saya?</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">Catatan Anda aman. Hanya Anda dan pengurus koperasi saja yang bisa melihat hasil perkembangan rumput laut Anda.</p>
                  </div>
                  <div>
                    <h4 className="font-black text-base text-[#006492] mb-2">Apa maksudnya "Siap Panen"?</h4>
                    <p className="text-sm text-gray-500 leading-relaxed">Itu artinya rumput laut Anda sudah cukup usia dan beratnya sudah bagus. Anda bisa mulai bersiap-siap untuk memanen hasil tersebut.</p>
                  </div>
                  <div className="pt-8 border-t border-gray-100 text-center">
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4">Ada kendala aplikasi?</p>
                    <a
                      href="https://wa.me/6285730302827"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 bg-[#25D366] text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all"
                    >
                      <span className="material-symbols-outlined !text-lg">chat</span>
                      Hubungi Pengembang (WA)
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 p-6 text-red-600 font-black text-xs uppercase tracking-[0.2em] mt-8 active:bg-red-50 rounded-3xl transition-all"
          >
            <span className="material-symbols-outlined md-icon">logout</span>
            KELUAR
          </button>
        </section>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 py-2 px-4 bg-gray-50 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Sistem Online • v2.1.0</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
