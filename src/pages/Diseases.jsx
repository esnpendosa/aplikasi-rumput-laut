import React from 'react';
import { useNavigate } from 'react-router-dom';

const Diseases = () => {
  const navigate = useNavigate();
  
  const diseaseList = [
    {
      name: "Ice-Ice (Memutih)",
      icon: "ac_unit",
      color: "text-blue-500",
      symptoms: "Batang rumput laut berubah menjadi putih, rapuh, dan mudah patah.",
      solution: "Jaga jarak tanam agar aliran air lancar, hindari perubahan salinitas (kadar garam) yang drastis, dan segera angkat tanaman yang sakit."
    },
    {
      name: "Epifit (Banyak Lumut)",
      icon: "Grass",
      color: "text-green-600",
      symptoms: "Terdapat lumut atau tumbuhan liar yang menempel dan menyelimuti rumput laut.",
      solution: "Lakukan pembersihan rutin secara manual (dikibas-kibas) dan pastikan lokasi tanam memiliki arus yang cukup kuat."
    },
    {
      name: "Bulir Keropos",
      icon: "error",
      color: "text-orange-500",
      symptoms: "Pertumbuhan thallus (cabang) tidak rata dan terlihat kerdil.",
      solution: "Gunakan bibit yang lebih muda dan berkualitas, serta pastikan kedalaman tanam tidak terlalu dangkal saat matahari terik."
    }
  ];

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="mr-4 w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all">
            <span className="material-symbols-outlined md-icon text-gray-700">arrow_back</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Panduan Penyakit</h1>
      </header>

      <main className="p-8">
        <div className="mb-10">
          <h2 className="display-large text-[#001e2c] mb-2">Kenali Masalah</h2>
          <p className="body-medium text-gray-500">Panduan cara menangani penyakit rumput laut di lapangan.</p>
        </div>

        <div className="space-y-6">
          {diseaseList.map((d, index) => (
            <div key={index} className="md-card !p-8 border-transparent bg-white shadow-xl shadow-gray-100/50">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center ${d.color}`}>
                   <span className="material-symbols-outlined !text-3xl">{d.icon}</span>
                </div>
                <h3 className="text-xl font-black text-[#001e2c]">{d.name}</h3>
              </div>
              
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Ciri-Ciri:</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{d.symptoms}</p>
                </div>
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/30">
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">Solusi Penanganan:</p>
                  <p className="text-sm text-blue-900 leading-relaxed font-medium">{d.solution}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 p-8 bg-[#001e2c] rounded-[40px] text-white text-center relative overflow-hidden">
           <div className="relative z-10">
              <p className="text-xs font-black uppercase tracking-widest mb-2 text-blue-400">Punya Pertanyaan?</p>
              <h4 className="text-lg font-bold mb-6">Hubungi penyuluh atau admin koperasi untuk bantuan lebih lanjut.</h4>
              <button 
                onClick={() => window.open('https://wa.me/6285730302827?text=Halo%20Developer,%20saya%20ingin%20konsultasi%20mengenai%20penyakit%20rumput%20laut%20saya.', '_blank')}
                className="bg-white text-[#001e2c] px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all"
              >
                 Konsultasi via WhatsApp
              </button>
           </div>
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        </div>
      </main>
    </div>
  );
};

export default Diseases;
