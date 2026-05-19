import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, query, orderBy, onSnapshot } from 'firebase/firestore';

const AddRecord = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activity, setActivity] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [healthStatus, setHealthStatus] = useState('Subur');
  const [availableSectors, setAvailableSectors] = useState(['A1', 'A2', 'A3', 'B1']);
  const [availableActivities, setAvailableActivities] = useState(['Cek Rumput', 'Pembersihan', 'Penimbangan', 'Panen']);
  const [currentStock, setCurrentStock] = useState(0);
  
  const [formData, setFormData] = useState({
    weight: '',
    length: '',
    pricePerKg: '5000',
    pandego: '',
    sak: '',
    potongan: '0',
    tambakType: 'Sewa',
    logType: 'Harvest', 
    salesKg: '',
    salesPrice: '',
    notes: ''
  });

  useEffect(() => {
    const fetchConfig = async () => {
      const docRef = doc(db, "app_config", "master_data");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        const sectors = data.sectors || [];
        const activities = data.activities || [];
        setAvailableSectors(sectors);
        setAvailableActivities(activities);
        if (activities.length > 0) setActivity(activities[0]);
        if (sectors.length > 0) setSelectedSector(sectors[0]);
      } else {
        setActivity('Cek Rumput');
        setSelectedSector('A1');
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "growth_logs"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let runningTotalKg = 0;
      let salesTotalKg = 0;
      snapshot.forEach(doc => {
        const log = doc.data();
        if (log.logType !== 'Sales') {
          const sisaKg = (parseFloat(log.weight) || 0) - (parseFloat(log.potongan) || 0);
          runningTotalKg += sisaKg;
        } else {
          salesTotalKg += parseFloat(log.salesKg) || 0;
        }
      });
      setCurrentStock(runningTotalKg - salesTotalKg);
    });
    return () => unsubscribe();
  }, []);

  const formatRupiah = (number) => {
    if (!number) return '';
    return new Intl.NumberFormat('id-ID').format(number);
  };

  const handlePriceChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setFormData({...formData, pricePerKg: value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!formData.weight && formData.logType === 'Harvest') {
        alert('Harap isi data pengukuran utama.');
        return;
    }

    if (formData.logType === 'Harvest') {
      const weightNum = parseFloat(formData.weight) || 0;
      const potonganNum = parseFloat(formData.potongan) || 0;
      const sakNum = parseFloat(formData.sak) || 0;

      if (weightNum < 0 || potonganNum < 0 || sakNum < 0) {
        alert('Berat, potongan, dan sak tidak boleh bernilai negatif!');
        return;
      }
      if (potonganNum > weightNum) {
        alert('Potongan tidak boleh lebih besar dari berat!');
        return;
      }
    }

    if (formData.logType === 'Sales') {
      const salesKgNum = parseFloat(formData.salesKg) || 0;
      const salesPriceNum = parseFloat(formData.salesPrice) || 0;

      if (salesKgNum < 0 || salesPriceNum < 0) {
        alert('Volume penjualan dan harga tidak boleh bernilai negatif!');
        return;
      }
      if (salesKgNum > currentStock) {
        alert(`Gagal menyimpan! Volume penjualan (${salesKgNum} KG) melebihi stok yang ada di gudang (${currentStock} KG).`);
        return;
      }
    }
    setLoading(true);
    try {
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      const realName = userDoc.exists() ? userDoc.data().displayName : (auth.currentUser.displayName || 'Petani');

      await addDoc(collection(db, "growth_logs"), {
        userId: auth.currentUser.uid,
        userName: realName,
        activity: activity,
        sector: selectedSector,
        logType: formData.logType,
        weight: formData.logType === 'Harvest' ? (parseFloat(formData.weight) || 0) : 0,
        length: formData.logType === 'Harvest' ? (parseFloat(formData.length) || 0) : 0,
        pricePerKg: parseFloat(formData.pricePerKg) || 5000,
        pandego: formData.pandego,
        sak: parseFloat(formData.sak) || 0,
        potongan: parseFloat(formData.potongan) || 0,
        tambakType: formData.tambakType,
        salesKg: formData.logType === 'Sales' ? (parseFloat(formData.salesKg) || 0) : 0,
        salesPrice: formData.logType === 'Sales' ? (parseFloat(formData.salesPrice) || 0) : 0,
        sisaKg: formData.logType === 'Harvest' ? ((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) : 0,
        tagihanPengadaan: formData.logType === 'Harvest' ? (((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) * 3000) : 0,
        tagihanPekerja: formData.logType === 'Harvest' ? (((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) * 2000) : 0,
        pandegoShare: formData.logType === 'Harvest' ? ((((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) * 3000) * 0.05) : 0,
        health: healthStatus,
        note: formData.notes,
        createdAt: serverTimestamp()
      });
      alert('Aktivitas berhasil dicatat!');
      navigate('/history');
    } catch (error) {
      console.error(error);
      alert('Gagal menyimpan data.');
    }
    setLoading(false);
  };

  return (
    <div className="slide-up bg-white min-h-screen pb-32 overflow-y-auto">
      <header className="top-bar">
        <button onClick={() => navigate(-1)} className="mr-2 w-12 h-12 flex items-center justify-center rounded-full active:bg-gray-100 transition-all">
            <span className="material-symbols-outlined md-icon !text-2xl text-[#001e2c]">arrow_back</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Laporan Lapangan</h1>
      </header>

      <main className="p-6">
        <div className="mb-8">
          <h2 className="display-large text-[#001e2c]">Input Data</h2>
          <p className="body-large text-gray-400">Catat setiap aktivitas budidaya dengan teliti.</p>
        </div>

        {/* Plot/Sector Selection */}
        <div className="mb-8">
          <label className="label-medium text-gray-400 block mb-4 uppercase tracking-widest">Pilih Petak</label>
          <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
            {availableSectors.map(s => (
              <button 
                key={s}
                onClick={() => setSelectedSector(s)}
                className={`min-w-[72px] h-14 flex items-center justify-center rounded-2xl font-bold text-sm transition-all border-2 ${
                    selectedSector === s 
                    ? 'bg-[#001e2c] text-white border-[#001e2c] shadow-lg' 
                    : 'bg-white text-gray-500 border-gray-100'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Tipe Laporan Toggle */}
        <div className="mb-8 bg-[#f2f2f7] p-1.5 rounded-[24px] flex">
            <button 
              onClick={() => setFormData({...formData, logType: 'Harvest'})}
              className={`flex-1 py-4 rounded-[20px] font-bold text-sm transition-all ${formData.logType === 'Harvest' ? 'bg-white text-[#001e2c] shadow-sm' : 'text-gray-400'}`}
            >PANEN</button>
            <button 
              onClick={() => setFormData({...formData, logType: 'Sales'})}
              className={`flex-1 py-4 rounded-[20px] font-bold text-sm transition-all ${formData.logType === 'Sales' ? 'bg-white text-[#006d3d] shadow-sm' : 'text-gray-400'}`}
            >PENJUALAN</button>
        </div>

        {/* Input Form Area */}
        <div className="space-y-6">
          {formData.logType === 'Harvest' ? (
            <>
              <div className="md-card !p-8 space-y-8">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="label-medium text-gray-400 block">BERAT (KG)</label>
                       <input 
                           type="number" 
                           step="0.1"
                           placeholder="0.0"
                           className="w-full bg-transparent border-b-2 border-gray-200 outline-none text-3xl font-bold text-[#001e2c] pb-2 focus:border-[#006492] transition-colors"
                           value={formData.weight}
                           onChange={(e) => setFormData({...formData, weight: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="label-medium text-gray-400 block">SAK</label>
                       <input 
                           type="number" 
                           placeholder="0"
                           className="w-full bg-transparent border-b-2 border-gray-200 outline-none text-3xl font-bold text-[#001e2c] pb-2 focus:border-[#006492] transition-colors"
                           value={formData.sak}
                           onChange={(e) => setFormData({...formData, sak: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="label-medium text-gray-400 block">NAMA PANDEGO</label>
                    <input 
                        type="text" 
                        placeholder="Masukkan nama..."
                        className="w-full bg-transparent border-b-2 border-gray-200 outline-none text-xl font-medium text-[#001e2c] pb-2 focus:border-[#006492] transition-colors"
                        value={formData.pandego}
                        onChange={(e) => setFormData({...formData, pandego: e.target.value})}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="label-medium text-gray-400 block">POTONGAN (KG)</label>
                       <input 
                           type="number" 
                           placeholder="0"
                           className="w-full bg-transparent border-b-2 border-gray-200 outline-none text-xl font-bold text-red-500 pb-2"
                           value={formData.potongan}
                           onChange={(e) => setFormData({...formData, potongan: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="label-medium text-gray-400 block">TIPE TAMBAK</label>
                       <select 
                         className="w-full h-10 bg-gray-100 rounded-xl px-2 text-xs font-bold outline-none border-none"
                         value={formData.tambakType}
                         onChange={(e) => setFormData({...formData, tambakType: e.target.value})}
                       >
                         <option value="Sewa">TAMBAK SEWA</option>
                         <option value="Petani">TAMBAK PETANI</option>
                       </select>
                    </div>
                 </div>
              </div>

              {/* FINANCIAL PREVIEW CARD - ANDROID STYLE */}
              <div className="md-card !bg-[#001e2c] !text-white !p-8 space-y-6">
                  <div className="flex items-center gap-3">
                     <span className="material-symbols-outlined text-blue-300">calculate</span>
                     <h4 className="label-medium uppercase tracking-widest text-blue-100">Estimasi Keuangan</h4>
                  </div>
                  <div className="space-y-4">
                     <div className="flex justify-between items-center border-b border-white/10 pb-3">
                        <span className="text-xs text-white/50">Pengadaan (3rb)</span>
                        <span className="font-bold text-blue-200">Rp {(((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) * 3000).toLocaleString('id-ID')}</span>
                     </div>
                     <div className="flex justify-between items-center border-b border-white/10 pb-3">
                        <span className="text-xs text-white/50">Upah Pekerja (2rb)</span>
                        <span className="font-bold text-green-300">Rp {(((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) * 2000).toLocaleString('id-ID')}</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-xs text-white/50">Pandego (5%)</span>
                        <span className="font-bold text-orange-300">Rp {((((parseFloat(formData.weight) || 0) - (parseFloat(formData.potongan) || 0)) * 3000) * 0.05).toLocaleString('id-ID')}</span>
                     </div>
                  </div>
              </div>
            </>
          ) : (
            <div className="md-card !p-8 space-y-8">
               <div className="bg-[#e6f4ea] p-6 rounded-3xl mb-4 border border-[#006d3d]/10">
                  <p className="text-xs font-bold text-[#001e2c] uppercase mb-1">Stok Gudang Saat Ini</p>
                  <p className="text-2xl font-black text-[#006d3d]">{currentStock.toLocaleString('id-ID')} KG</p>
               </div>
               <div className="space-y-2">
                 <label className="label-medium text-gray-400 block">TOTAL TERJUAL (KG)</label>
                 <input 
                     type="number" 
                     placeholder="0"
                     className="w-full bg-transparent border-b-2 border-gray-200 outline-none text-4xl font-bold text-[#006d3d] pb-2"
                     value={formData.salesKg}
                     onChange={(e) => setFormData({...formData, salesKg: e.target.value})}
                 />
               </div>
               <div className="space-y-2">
                 <label className="label-medium text-gray-400 block">HARGA JUAL (RP)</label>
                 <input 
                     type="number" 
                     placeholder="Contoh: 7500"
                     className="w-full bg-transparent border-b-2 border-gray-200 outline-none text-2xl font-bold text-[#001e2c] pb-2"
                     value={formData.salesPrice}
                     onChange={(e) => setFormData({...formData, salesPrice: e.target.value})}
                 />
               </div>
               <div className="bg-green-50 p-6 rounded-3xl">
                  <p className="text-xs font-bold text-green-600 uppercase mb-1">Total Pendapatan</p>
                  <p className="text-2xl font-black text-[#006d3d]">Rp {((parseFloat(formData.salesKg) || 0) * (parseFloat(formData.salesPrice) || 0)).toLocaleString('id-ID')}</p>
               </div>
            </div>
          )}

          <div className="space-y-4 pt-4">
             <label className="label-medium text-gray-400 block uppercase">Catatan Tambahan</label>
             <textarea 
               placeholder="Tulis kondisi lahan atau catatan lainnya..."
               className="w-full bg-[#f2f2f7] rounded-[28px] p-6 text-sm outline-none border-none h-32 focus:ring-2 ring-blue-100 transition-all"
               value={formData.notes}
               onChange={(e) => setFormData({...formData, notes: e.target.value})}
             />
          </div>

          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-[#001e2c] text-white py-6 rounded-[28px] font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <span className="material-symbols-outlined">send</span>
                <span>Simpan Laporan</span>
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
};

export default AddRecord;
