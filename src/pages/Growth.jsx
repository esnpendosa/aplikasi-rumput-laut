import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, getDoc, where } from 'firebase/firestore';

const Growth = ({ onMenuClick, user }) => {
  const [stats, setStats] = useState({
    avgWeight: 0,
    avgLength: 0,
    progress: 0,
    count: 0,
    daysSincePlanting: 0,
    targetDays: 45
  });

  useEffect(() => {
    const fetchConfig = async () => {
      if (!auth.currentUser) return;
      
      const docRef = doc(db, "app_config", "master_data");
      const docSnap = await getDoc(docRef);
      const targetDays = docSnap.exists() ? (docSnap.data().harvestDays || 45) : 45;

      const userRef = collection(db, "growth_logs");
      let q;
      // Filter: Petani hanya lihat data sendiri, Pengurus lihat semua
      if (user?.role === 'Pengurus') {
        q = query(userRef, orderBy("createdAt", "desc"));
      } else {
        q = query(userRef, where("userId", "==", auth.currentUser.uid), orderBy("createdAt", "desc"));
      }

      const unsubscribe = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          let totalWeight = 0;
          let totalLength = 0;
          let validWeightCount = 0;
          let validLengthCount = 0;
          let lastPlantingDate = null;

          snapshot.forEach(doc => {
            const data = doc.data();
            if (data.logType === 'Sales') return; // Skip sales logs from growth statistics

            const w = parseFloat(data.weight);
            const l = parseFloat(data.length);
            
            if (!isNaN(w)) {
              totalWeight += w;
              validWeightCount++;
            }
            if (!isNaN(l)) {
              totalLength += l;
              validLengthCount++;
            }

            if ((data.activity === 'Tanam' || data.activity === 'Planting' || data.activity === 'Bibit') && !lastPlantingDate) {
               lastPlantingDate = data.createdAt?.toDate();
            }
          });

          let daysPassed = 0;
          if (lastPlantingDate) {
             const now = new Date();
             const diffTime = Math.abs(now - lastPlantingDate);
             daysPassed = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }

          setStats({
            avgWeight: validWeightCount > 0 ? (totalWeight / validWeightCount) : 0,
            avgLength: validLengthCount > 0 ? (totalLength / validLengthCount) : 0,
            progress: Math.min(100, (daysPassed / targetDays) * 100),
            daysSincePlanting: daysPassed,
            targetDays: targetDays,
            count: snapshot.size
          });
        } else {
          setStats({ avgWeight: 0, avgLength: 0, progress: 0, count: 0, daysSincePlanting: 0, targetDays: targetDays });
        }
      });
      return () => unsubscribe();
    };
    fetchConfig();
  }, [user]);

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={onMenuClick} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-4">
          <span className="material-symbols-outlined md-icon text-gray-700">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Pantau Hasil</h1>
      </header>

      <main className="p-6">
        <div className="mb-10 px-2 text-center">
           <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">Statistik Pertumbuhan</p>
           <h2 className="display-large text-[#001e2c]">{user?.role === 'Pengurus' ? 'Data Seluruh Koperasi' : 'Data Saya'}</h2>
           <p className="body-medium text-gray-400 font-medium mt-1">Hari Ke-{stats.daysSincePlanting} Setelah Tanam</p>
        </div>

        {/* Circular Target */}
        <section className="mb-12 flex flex-col items-center">
           <div className="relative w-56 h-56 mb-10">
              <svg className="w-full h-full transform -rotate-90">
                 <circle cx="112" cy="112" r="100" stroke="#f1f3f4" strokeWidth="16" fill="transparent" />
                 <circle cx="112" cy="112" r="100" stroke="#006d3d" strokeWidth="16" fill="transparent" strokeDasharray="628.3" strokeDashoffset={(628.3 * (100 - stats.progress)) / 100} strokeLinecap="round" className="transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-5xl font-black text-gray-900">{Math.round(stats.progress)}%</span>
                 <span className="label-small text-gray-400 font-black tracking-widest uppercase">Target Panen</span>
              </div>
           </div>
           
           <div className="text-center mb-10">
              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">
                 Target: {stats.targetDays} Hari Panen
              </p>
           </div>

           <div className="grid grid-cols-2 gap-4 w-full px-2">
              <div className="md-card !p-6 flex flex-col gap-2 border-transparent bg-white shadow-xl shadow-gray-100">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rata-rata Berat</p>
                 <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#006492]">{stats.avgWeight.toFixed(1)}</span>
                    <span className="text-xs font-bold text-gray-400">kg</span>
                 </div>
              </div>
              <div className="md-card !p-6 flex flex-col gap-2 border-transparent bg-white shadow-xl shadow-gray-100">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rata-rata Panjang</p>
                 <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#006492]">{stats.avgLength.toFixed(1)}</span>
                    <span className="text-xs font-bold text-gray-400">cm</span>
                 </div>
              </div>
           </div>
        </section>

        {/* AI Insight */}
        <section className="px-2">
           <div className="bg-[#001e2c] rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-[#006492]/20 rounded-full blur-3xl"></div>
              <div className="relative z-10">
                 <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined md-icon text-[#c3e8ff] filled">auto_awesome</span>
                    <h4 className="title-medium text-white !text-sm uppercase tracking-widest font-black">Saran Budidaya</h4>
                 </div>
                 <p className="text-white/80 body-medium leading-relaxed mb-8">
                    {stats.daysSincePlanting > 35 
                      ? `Rumput laut sudah memasuki hari ke-${stats.daysSincePlanting}. Persiapkan peralatan panen dan cek cuaca untuk penjemuran.`
                      : 'Rumput laut masih dalam masa pertumbuhan optimal. Pastikan tidak ada sampah plastik yang menyangkut di tali.'}
                 </p>
                 <div className="bg-white/10 rounded-2xl p-4 inline-block">
                    <p className="text-[10px] text-white/40 uppercase font-black tracking-widest mb-1">Status HST</p>
                    <p className="text-xs font-black text-green-400 uppercase tracking-widest">
                       {stats.daysSincePlanting} DARI {stats.targetDays} HARI
                    </p>
                 </div>
              </div>
           </div>
        </section>
      </main>
    </div>
  );
};

export default Growth;
