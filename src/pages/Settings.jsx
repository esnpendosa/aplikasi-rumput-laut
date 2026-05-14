import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const Settings = ({ onMenuClick }) => {
  const [sectors, setSectors] = useState(['A1', 'A2', 'A3', 'B1']);
  const [activities, setActivities] = useState(['Cek Rumput', 'Pembersihan', 'Penimbangan', 'Panen']);
  const [harvestDays, setHarvestDays] = useState(45);
  const [newSector, setNewSector] = useState('');
  const [newActivity, setNewActivity] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      const docRef = doc(db, "app_config", "master_data");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSectors(data.sectors || []);
        setActivities(data.activities || []);
        setHarvestDays(data.harvestDays || 45);
      }
      setLoading(false);
    };
    fetchConfig();
  }, []);

  const saveConfig = async (updatedSectors, updatedActivities, updatedDays) => {
    setSaving(true);
    try {
      await setDoc(doc(db, "app_config", "master_data"), {
        sectors: updatedSectors,
        activities: updatedActivities,
        harvestDays: Number(updatedDays)
      });
    } catch (error) {
      console.error(error);
    }
    setSaving(false);
  };

  const addSector = () => {
    if (!newSector) return;
    const updated = [...sectors, newSector];
    setSectors(updated);
    setNewSector('');
    saveConfig(updated, activities, harvestDays);
  };

  const removeSector = (index) => {
    const updated = sectors.filter((_, i) => i !== index);
    setSectors(updated);
    saveConfig(updated, activities, harvestDays);
  };

  const addActivity = () => {
    if (!newActivity) return;
    const updated = [...activities, newActivity];
    setActivities(updated);
    setNewActivity('');
    saveConfig(sectors, updated, harvestDays);
  };

  const removeActivity = (index) => {
    const updated = activities.filter((_, i) => i !== index);
    setActivities(updated);
    saveConfig(sectors, updated, harvestDays);
  };

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={onMenuClick} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-4">
          <span className="material-symbols-outlined md-icon text-gray-700">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Pengaturan</h1>
      </header>

      <main className="p-6">
        <div className="mb-10 px-2">
           <h2 className="display-large text-[#001e2c]">Kelola Pilihan</h2>
           <p className="body-medium text-gray-500 mt-1">Sesuaikan daftar petak dan kegiatan Anda.</p>
        </div>

        {/* Manage Sectors */}
        <section className="mb-12">
           <div className="flex justify-between items-center mb-6 px-2">
              <h3 className="title-medium text-[#001e2c]">Daftar Petak/Lokasi</h3>
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{sectors.length} Item</span>
           </div>
           
           <div className="space-y-3 mb-6">
              {sectors.map((s, index) => (
                <div key={index} className="md-card !p-4 flex items-center justify-between border-gray-100 shadow-sm">
                   <span className="font-bold text-[#001e2c]">{s}</span>
                   <button onClick={() => removeSector(index)} className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                      <span className="material-symbols-outlined !text-sm">delete</span>
                   </button>
                </div>
              ))}
           </div>

           <div className="flex gap-2 px-2">
              <input 
                type="text" 
                placeholder="Tambah Petak (Contoh: B2)" 
                className="flex-1 bg-gray-50 rounded-2xl px-6 py-4 outline-none border-2 border-transparent focus:border-blue-100 transition-all text-sm"
                value={newSector}
                onChange={(e) => setNewSector(e.target.value)}
              />
              <button onClick={addSector} className="w-14 h-14 bg-[#001e2c] text-white rounded-2xl flex items-center justify-center active:scale-95 transition-all">
                 <span className="material-symbols-outlined">add</span>
              </button>
           </div>
        </section>

        {/* Manage Activities */}
        <section className="mb-12">
           <div className="flex justify-between items-center mb-6 px-2">
              <h3 className="title-medium text-[#001e2c]">Jenis Kegiatan</h3>
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{activities.length} Item</span>
           </div>
           
           <div className="space-y-3 mb-6">
              {activities.map((a, index) => (
                <div key={index} className="md-card !p-4 flex items-center justify-between border-gray-100 shadow-sm">
                   <span className="font-bold text-[#001e2c]">{a}</span>
                   <button onClick={() => removeActivity(index)} className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                      <span className="material-symbols-outlined !text-sm">delete</span>
                   </button>
                </div>
              ))}
           </div>

           <div className="flex gap-2 px-2">
              <input 
                type="text" 
                placeholder="Tambah Kegiatan (Contoh: Ikat Bibit)" 
                className="flex-1 bg-gray-50 rounded-2xl px-6 py-4 outline-none border-2 border-transparent focus:border-blue-100 transition-all text-sm"
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
              />
              <button onClick={addActivity} className="w-14 h-14 bg-[#001e2c] text-white rounded-2xl flex items-center justify-center active:scale-95 transition-all">
                 <span className="material-symbols-outlined">add</span>
              </button>
           </div>
        </section>

        {/* Target Panen Setting */}
        <section className="mb-12">
           <h3 className="title-medium text-[#001e2c] mb-6 px-2">Target Waktu Panen</h3>
           <div className="md-card !p-6 border-transparent bg-white shadow-sm">
              <label className="label-small text-gray-400 block mb-2">TARGET HARI (HST)</label>
              <div className="flex gap-4 items-center">
                 <input 
                   type="number" 
                   className="flex-1 bg-gray-50 rounded-2xl px-6 py-4 outline-none font-bold text-lg"
                   value={harvestDays}
                   onChange={(e) => {
                      setHarvestDays(e.target.value);
                      saveConfig(sectors, activities, e.target.value);
                   }}
                 />
                 <span className="font-bold text-gray-400">Hari</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-4 italic">Progres di menu "Pantau Hasil" akan dihitung berdasarkan angka ini.</p>
           </div>
        </section>

        {saving && <div className="fixed bottom-24 right-6 bg-blue-600 text-white px-4 py-2 rounded-full text-[10px] font-black shadow-lg animate-bounce">Menyimpan...</div>}
      </main>
    </div>
  );
};

export default Settings;
