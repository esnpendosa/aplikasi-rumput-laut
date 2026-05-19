import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc } from 'firebase/firestore';

const ManageLogs = ({ onMenuClick }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const q = query(collection(db, "growth_logs"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const data = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setLogs(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Hapus catatan ini secara permanen?")) {
      try {
        await deleteDoc(doc(db, "growth_logs", id));
      } catch (error) {
        console.error("Error deleting:", error);
      }
    }
  };

  const handleEdit = (log) => {
    setSelectedLog(log);
    setEditData(log);
    setIsEditModalOpen(true);
  };

  const handleSave = async () => {
    const weightNum = Number(editData.weight);
    const lengthNum = Number(editData.length);
    if (weightNum < 0 || lengthNum < 0) {
      alert("Berat dan panjang tidak boleh bernilai negatif!");
      return;
    }
    try {
      const logRef = doc(db, "growth_logs", selectedLog.id);
      await updateDoc(logRef, {
        sector: editData.sector,
        weight: weightNum,
        length: lengthNum,
        health: editData.health,
        note: editData.note
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error updating:", error);
    }
  };

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={onMenuClick} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-4">
          <span className="material-symbols-outlined md-icon text-gray-700">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Manajemen Data</h1>
      </header>

      <main className="p-6">
        <div className="mb-8 px-2">
           <h2 className="display-large text-[#001e2c]">Kelola Riwayat</h2>
           <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-2">Ubah atau Hapus Catatan Aktivitas</p>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-20 text-gray-300 font-black uppercase text-[10px]">Memuat...</div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="md-card !p-5 flex items-center justify-between border-gray-100 shadow-sm">
                <div className="flex-1">
                   <div className="flex items-center gap-2 mb-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                         {log.createdAt?.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      </p>
                      <span className={`w-1.5 h-1.5 rounded-full ${log.health === 'Optimal' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                   </div>
                      <h4 className="title-medium text-[#001e2c] !text-sm">
                         {log.activity === 'Harvesting' ? 'Panen' : 
                          log.activity === 'Monitoring' ? 'Cek Rumput' : 
                          log.activity === 'Planting' ? 'Tanam' : log.activity} - Sektor {log.sector}
                      </h4>
                      <p className="text-[11px] text-gray-500">{log.weight} kg • {log.length} cm</p>
                </div>
                <div className="flex gap-2">
                   <span className={`text-[8px] font-black px-2 py-1 rounded-md uppercase self-center ${
                      log.health === 'Subur' || log.health === 'Optimal' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                   }`}>
                      {log.health === 'Optimal' ? 'SUBUR' : log.health === 'Epifit' ? 'BANYAK LUMUT' : log.health}
                   </span>
                   <button onClick={() => handleEdit(log)} className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <span className="material-symbols-outlined !text-lg">edit</span>
                   </button>
                   <button onClick={() => handleDelete(log.id)} className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                      <span className="material-symbols-outlined !text-lg">delete</span>
                   </button>
                </div>
              </div>
            ))
          )}
        </div>

        {isEditModalOpen && (
           <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center">
              <div className="bg-white w-full max-w-md rounded-t-[40px] p-8 animate-slide-up">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="title-large text-[#001e2c]">Ubah Catatan</h3>
                    <button onClick={() => setIsEditModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50">
                       <span className="material-symbols-outlined">close</span>
                    </button>
                 </div>
                 <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="label-small text-gray-400">BERAT (KG)</label>
                          <input type="number" className="w-full bg-gray-50 rounded-2xl p-4 font-bold outline-none" value={editData.weight} onChange={(e) => setEditData({...editData, weight: e.target.value})} />
                       </div>
                       <div className="space-y-2">
                          <label className="label-small text-gray-400">PANJANG (CM)</label>
                          <input type="number" className="w-full bg-gray-50 rounded-2xl p-4 font-bold outline-none" value={editData.length} onChange={(e) => setEditData({...editData, length: e.target.value})} />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="label-small text-gray-400">KESEHATAN</label>
                       <div className="flex gap-2">
                          {['Subur', 'Kuning', 'Banyak Lumut'].map((h) => (
                            <button
                              key={h}
                              onClick={() => setEditData({...editData, health: h})}
                              className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                                editData.health === h ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'
                              }`}
                            >
                              {h.toUpperCase()}
                            </button>
                          ))}
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="label-small text-gray-400">KETERANGAN</label>
                       <textarea className="w-full bg-gray-50 rounded-2xl p-4 text-sm outline-none" rows="3" value={editData.note} onChange={(e) => setEditData({...editData, note: e.target.value})} />
                    </div>
                    <button onClick={handleSave} className="w-full bg-[#001e2c] text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest">
                       SIMPAN PERUBAHAN
                    </button>
                 </div>
              </div>
           </div>
        )}
      </main>
    </div>
  );
};

export default ManageLogs;
