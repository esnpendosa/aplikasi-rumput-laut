import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';

const HarvestHistory = ({ onMenuClick, user }) => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q;
    if (auth.currentUser) {
      const userRef = collection(db, "growth_logs");
      if (user?.role === 'Pengurus') {
        q = query(userRef, orderBy("createdAt", "desc"));
      } else {
        q = query(userRef, where("userId", "==", auth.currentUser.uid), orderBy("createdAt", "desc"));
      }
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const data = [];
        querySnapshot.forEach((doc) => {
          data.push({ id: doc.id, ...doc.data() });
        });
        setLogs(data);
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [user]);

  return (
    <div className="slide-up bg-white min-h-screen pb-32 overflow-y-auto">
      <header className="top-bar">
        <button onClick={onMenuClick} className="mr-2 w-12 h-12 flex items-center justify-center rounded-full active:bg-gray-100 transition-all">
          <span className="material-symbols-outlined md-icon !text-2xl text-[#001e2c]">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Riwayat Laporan</h1>
      </header>

      <main className="p-6">
        <section className="mb-8">
          <h2 className="display-large text-[#001e2c] mb-6">Ringkasan</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="md-card !bg-[#001e2c] !text-white !p-6 border-none shadow-xl">
              <span className="label-medium text-white/40 block mb-1 uppercase tracking-widest text-[10px]">Total Panen</span>
              <div className="text-4xl font-black text-white">
                {logs.filter(l => l.logType !== 'Sales').length}
                <span className="text-xs font-normal text-white/40 ml-2">Kali</span>
              </div>
            </div>
            <div className="md-card !bg-[#f2f2f7] !p-6 border-none shadow-none">
              <span className="label-medium text-gray-400 block mb-1 uppercase tracking-widest text-[10px]">Penjualan</span>
              <div className="text-4xl font-black text-[#006d3d]">
                {logs.filter(l => l.logType === 'Sales').length}
                <span className="text-xs font-normal text-gray-400 ml-2">Data</span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-center mb-6">
            <h3 className="title-medium text-[#001e2c]">Daftar Aktivitas</h3>
            <span className="text-xs font-bold text-gray-400">{logs.length} Total</span>
          </div>

          <div className="space-y-6">
            {loading ? (
              <div className="flex flex-col items-center py-20 gap-4">
                 <div className="w-10 h-10 border-4 border-[#001e2c] border-t-transparent rounded-full animate-spin"></div>
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sinkronisasi Data...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-24 bg-[#f2f2f7] rounded-[40px] border-2 border-dashed border-gray-200 mx-2">
                <span className="material-symbols-outlined !text-6xl text-gray-300 mb-4">inventory</span>
                <p className="text-gray-400 font-bold text-sm uppercase tracking-widest mb-1">Belum ada laporan</p>
                <p className="text-xs text-gray-300">Klik tombol + untuk mulai mencatat</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="md-card active:scale-[0.98] transition-all bg-white relative overflow-hidden group">
                  <div className={`absolute left-0 top-0 bottom-0 w-2 ${log.logType === 'Sales' ? 'bg-[#006d3d]' : 'bg-[#006492]'}`}></div>
                  
                  <div className="flex justify-between items-start mb-4 ml-2">
                    <div>
                      <p className="label-medium text-gray-400 mb-1 uppercase tracking-widest text-[10px]">
                         {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'long' }) : 'Terbaru'}
                      </p>
                       <h4 className="title-medium text-[#001e2c]">
                         {log.logType === 'Sales' ? 'Penjualan Hasil' : (log.activity || 'Panen Rumput')}
                      </h4>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold uppercase">Petak {log.sector || 'A1'}</span>
                        {user?.role === 'Pengurus' && (
                          <span className="px-3 py-1 bg-[#c3e8ff] text-[#001e2c] rounded-full text-[10px] font-bold uppercase">
                             {log.userName || 'Sistem'}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                       <span className="material-symbols-outlined">{log.logType === 'Sales' ? 'payments' : 'layers'}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-8 py-4 ml-2 border-t border-gray-50">
                     {log.logType !== 'Sales' ? (
                       <>
                        <div>
                           <p className="label-medium text-gray-400 uppercase tracking-widest text-[9px] mb-1">Berat</p>
                           <p className="text-2xl font-black text-[#001e2c]">{log.weight} <span className="text-xs font-normal text-gray-300">kg</span></p>
                        </div>
                        <div>
                           <p className="label-medium text-gray-400 uppercase tracking-widest text-[9px] mb-1">Panjang</p>
                           <p className="text-2xl font-black text-[#001e2c]">{log.length || '-'} <span className="text-xs font-normal text-gray-300">cm</span></p>
                        </div>
                       </>
                     ) : (
                       <>
                        <div>
                           <p className="label-medium text-gray-400 uppercase tracking-widest text-[9px] mb-1">Volume</p>
                           <p className="text-2xl font-black text-[#006d3d]">{log.salesKg} <span className="text-xs font-normal text-gray-300">kg</span></p>
                        </div>
                        <div>
                           <p className="label-medium text-gray-400 uppercase tracking-widest text-[9px] mb-1">Total</p>
                           <p className="text-2xl font-black text-[#006d3d]">Rp {((log.salesKg||0)*(log.salesPrice||0)).toLocaleString('id-ID')}</p>
                        </div>
                       </>
                     )}
                  </div>

                  {log.note && (
                    <div className="bg-[#f2f2f7] rounded-2xl p-4 mt-2 ml-2">
                       <p className="text-xs italic text-gray-500 leading-relaxed">"{log.note}"</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default HarvestHistory;
