import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { exportToExcelGeneral } from '../services/reportService';

const Recap = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterActivity, setFilterActivity] = useState('Semua');

  useEffect(() => {
    const q = query(collection(db, "growth_logs"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setLogs(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const totalWeight = logs.reduce((sum, log) => sum + (Number(log.weight) || 0), 0);
  const totalPanen = logs.filter(l => l.activity === 'Panen' || l.activity === 'Harvesting').length;
  const activeSectors = [...new Set(logs.map(l => l.sector))].length;
  
  const filteredLogs = filterActivity === 'Semua' 
    ? logs 
    : logs.filter(l => (l.activity === filterActivity) || (filterActivity === 'Panen' && l.activity === 'Harvesting'));

  const exportToExcel = () => {
    const excelData = logs.map(log => ({
      'Tanggal': log.createdAt?.toDate().toLocaleDateString('id-ID') || "-",
      'Nama Petani': log.userName || "Petani KMP",
      'Petak/Lokasi': log.sector || "-",
      'Jenis Kegiatan': log.activity || "Pengecekan",
      'Berat (KG)': log.weight || 0,
      'Panjang (CM)': log.length || 0,
      'Kondisi': log.health || "Normal",
      'Catatan': log.note || "-"
    }));

    const dateStr = new Date().toISOString().split('T')[0];
    exportToExcelGeneral(excelData, `Laporan_Kopdes_${dateStr}.xlsx`);
  };

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={onMenuClick} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-4">
          <span className="material-symbols-outlined md-icon text-gray-700">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Laporan Pengurus</h1>
      </header>

      <main className="p-6">
        {/* Dashboard Cards - FIXED VISIBILITY */}
        <section className="mb-10">
           <div className="rounded-[40px] p-8 bg-[#001e2c] text-white shadow-2xl relative overflow-hidden mb-6 border-4 border-blue-900/20">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-blue-600/30 rounded-full blur-3xl"></div>
              <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.2em] mb-2">Total Produksi Seluruh Anggota</p>
              <div className="flex items-baseline gap-2 mb-2">
                 <span className="text-6xl font-black text-white">{totalWeight.toLocaleString('id-ID')}</span>
                 <span className="text-xl font-bold text-blue-400">KG</span>
              </div>
              <div className="h-[1px] bg-white/10 my-6"></div>
              <div className="flex justify-between items-center relative z-10">
                 <div>
                    <p className="text-[9px] text-blue-300 uppercase font-black mb-1">Jumlah Panen</p>
                    <p className="text-lg font-black text-white">{totalPanen} <span className="text-[10px] text-blue-400">Kali</span></p>
                 </div>
                 <div className="flex gap-2">
                    <button 
                      onClick={() => navigate('/detailed-report')}
                      className="bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95"
                    >
                       <span className="material-symbols-outlined !text-base">table_chart</span>
                       Tabel Rinci
                    </button>
                    <button 
                      onClick={exportToExcel}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95 shadow-xl shadow-blue-900/40"
                    >
                       <span className="material-symbols-outlined !text-base">table_view</span>
                       Excel (.xlsx)
                    </button>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="rounded-[32px] p-6 bg-white border border-gray-100 shadow-sm">
                 <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Petak Aktif</p>
                 <p className="text-3xl font-black text-[#001e2c]">{activeSectors}</p>
              </div>
              <div className="rounded-[32px] p-6 bg-white border border-gray-100 shadow-sm">
                 <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Kondisi Subur</p>
                 <p className="text-3xl font-black text-green-600">{logs.filter(l => l.health === 'Subur' || l.health === 'Optimal').length}</p>
              </div>
           </div>
        </section>

        {/* Detailed Logs List */}
        <section>
           <div className="flex justify-between items-center mb-6 px-2">
              <h2 className="title-medium text-[#001e2c]">Daftar Aktivitas Petani</h2>
              <select 
                className="bg-gray-100 border-none rounded-xl text-[10px] font-black px-3 py-2 outline-none text-gray-600 uppercase"
                value={filterActivity}
                onChange={(e) => setFilterActivity(e.target.value)}
              >
                 <option value="Semua">Semua</option>
                 <option value="Tanam">Tanam</option>
                 <option value="Cek Rumput">Cek</option>
                 <option value="Panen">Panen</option>
              </select>
           </div>

           <div className="space-y-4">
              {loading ? (
                <div className="text-center py-20 text-gray-300 font-black uppercase text-[10px] animate-pulse">Memuat data koperasi...</div>
              ) : filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <div key={log.id} className="rounded-[32px] p-6 border border-gray-100 bg-white hover:border-blue-200 transition-all shadow-sm">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                              log.activity === 'Panen' || log.activity === 'Harvesting' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                           }`}>
                              <span className="material-symbols-outlined !text-2xl">
                                 {log.activity === 'Panen' || log.activity === 'Harvesting' ? 'local_shipping' : 'visibility'}
                              </span>
                           </div>
                           <div>
                              <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-1">
                                 {log.userName || 'Petani Koperasi'}
                              </p>
                              <h4 className="text-base font-black text-[#001e2c]">
                                 {log.activity} - {log.sector}
                              </h4>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-base font-black text-[#001e2c]">{log.weight} KG</p>
                           <p className="text-[10px] font-bold text-gray-400 uppercase">{log.createdAt?.toDate().toLocaleDateString('id-ID')}</p>
                        </div>
                     </div>
                     <div className="bg-blue-50/30 rounded-2xl p-4 border border-blue-100/30">
                        <p className="text-xs text-gray-600 italic leading-relaxed">"{log.note || 'Tidak ada catatan tambahan.'}"</p>
                     </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 bg-gray-50 rounded-[40px] text-gray-300 text-xs italic">
                   Belum ada aktivitas untuk kategori ini.
                </div>
              )}
           </div>
        </section>
      </main>
    </div>
  );
};

export default Recap;
