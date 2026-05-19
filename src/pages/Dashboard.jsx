import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, where } from 'firebase/firestore';

const Dashboard = ({ user, onMenuClick }) => {
  const navigate = useNavigate();
  const [weather, setWeather] = useState({ 
    temp: '--', 
    condition: 'Mendeteksi...', 
    icon: 'cloud', 
    location: 'Lahan Budidaya' 
  });
  const [stats, setStats] = useState({ weight: 0, count: 0 });

  useEffect(() => {
    const fetchWeather = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
            const data = await res.json();
            const geo = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const geoData = await geo.json();
            const locName = geoData.address.city || geoData.address.town || geoData.address.village || 'Lokasi Budidaya';

            if (data.current_weather) {
              setWeather({
                temp: Math.round(data.current_weather.temperature) + '°',
                condition: getWeatherDesc(data.current_weather.weathercode),
                icon: getWeatherIcon(data.current_weather.weathercode),
                location: locName
              });
            }
          } catch (e) {
            setWeather({ temp: '30°', condition: 'CERAH', icon: 'sunny', location: 'Gresik, Jatim' });
          }
        }, () => {
          setWeather({ temp: '30°', condition: 'CERAH', icon: 'sunny', location: 'Gresik, Jatim' });
        });
      }
    };
    fetchWeather();
  }, []);

  const getWeatherDesc = (c) => {
    if (c === 0) return 'CERAH';
    if (c <= 3) return 'CERAH BERAWAN';
    return 'BERAWAN';
  };

  const getWeatherIcon = (c) => {
    if (c === 0) return 'wb_sunny';
    if (c <= 3) return 'cloud';
    return 'cloud';
  };

  useEffect(() => {
    if (auth.currentUser) {
      const q = user?.role === 'Pengurus' 
        ? query(collection(db, "growth_logs"), orderBy("createdAt", "desc"))
        : query(collection(db, "growth_logs"), where("userId", "==", auth.currentUser.uid), orderBy("createdAt", "desc"));

      const unsub = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map(doc => doc.data());
          // Find the last actual harvest record (not Sales) to display its weight
          const lastHarvest = list.find(d => d.logType !== 'Sales');
          const lastWeight = lastHarvest ? (lastHarvest.weight || 0) : 0;
          setStats({ weight: lastWeight, count: snap.size });
        } else {
          setStats({ weight: 0, count: 0 });
        }
      });
      return () => unsub();
    }
  }, [user]);

  return (
    <div className="slide-up bg-white min-h-screen pb-32 overflow-y-auto">
      <header className="top-bar">
        <button onClick={onMenuClick} className="w-12 h-12 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-2">
          <span className="material-symbols-outlined md-icon !text-2xl text-[#001e2c]">menu</span>
        </button>
        <div className="flex-1">
           <h1 className="title-medium text-[#001e2c]">Budidaya Laut</h1>
        </div>
        <button onClick={() => navigate('/profile')} className="w-10 h-10 rounded-full bg-gray-100 border-2 border-white shadow-sm overflow-hidden active:scale-95 transition-all">
           <img src={user?.photoURL || "https://ui-avatars.com/api/?name="+user?.displayName} alt="Profile" className="w-full h-full object-cover" />
        </button>
      </header>

      <main className="p-6">
        <div className="mb-8">
           <p className="body-large text-gray-400 font-medium">Selamat Datang,</p>
           <h2 className="display-large text-[#001e2c]">{user?.displayName?.split(' ')[0] || 'Admin'}</h2>
        </div>

        {/* MODERN ANDROID WEATHER CARD */}
        <section className="mb-8">
           <div className="bg-gradient-to-br from-[#001e2c] to-[#003d5b] rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-blue-400/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-10">
                   <div>
                      <div className="flex items-center gap-2 mb-3 bg-white/10 w-fit px-4 py-1.5 rounded-full backdrop-blur-md border border-white/5">
                         <span className="material-symbols-outlined !text-[12px] text-blue-400 filled">location_on</span>
                         <span className="text-[10px] font-bold text-white/90 uppercase tracking-widest">{weather.location}</span>
                      </div>
                      <div className="flex items-start">
                         <span className="text-7xl font-black text-white tracking-tighter">{weather.temp}</span>
                         <span className="text-3xl font-bold text-blue-400 mt-2 ml-1">C</span>
                      </div>
                      <p className="text-lg font-medium text-white/70 mt-1 uppercase tracking-widest">{weather.condition}</p>
                   </div>
                   <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-xl border border-white/5 shadow-inner">
                      <span className="material-symbols-outlined !text-6xl text-yellow-400 filled">{weather.icon}</span>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-center gap-3 border border-white/5 backdrop-blur-md">
                      <span className="material-symbols-outlined !text-xl text-blue-300">air</span>
                      <p className="text-[11px] font-bold text-white/80 uppercase">Angin Tenang</p>
                   </div>
                   <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-center gap-3 border border-white/5 backdrop-blur-md">
                      <span className="material-symbols-outlined !text-xl text-cyan-300">waves</span>
                      <p className="text-[11px] font-bold text-white/80 uppercase">Gelombang 0.5m</p>
                   </div>
                </div>
              </div>
           </div>
        </section>

        <section className="grid grid-cols-2 gap-4 mb-8">
           <div className="md-card flex flex-col gap-4 bg-[#f2f2f7] border-none shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                 <span className="material-symbols-outlined !text-2xl filled">monitoring</span>
              </div>
              <div>
                <span className="label-medium text-gray-500 uppercase block mb-1">Hasil Terakhir</span>
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl font-black text-[#001e2c]">{stats.weight}</span>
                   <span className="text-sm font-bold text-gray-400">kg</span>
                </div>
              </div>
           </div>
           <div className="md-card flex flex-col gap-4 bg-[#f2f2f7] border-none shadow-none">
              <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center shadow-sm">
                 <span className="material-symbols-outlined !text-2xl filled">data_exploration</span>
              </div>
              <div>
                <span className="label-medium text-gray-500 uppercase block mb-1">Total Entri</span>
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl font-black text-[#001e2c]">{stats.count}</span>
                   <span className="text-sm font-bold text-gray-400">Data</span>
                </div>
              </div>
           </div>
        </section>

        <section className="mb-4">
           <div className="flex justify-between items-center mb-6">
              <h3 className="title-medium text-[#001e2c]">Menu Utama</h3>
              <button className="text-sm font-bold text-blue-600 active:opacity-50">Lainnya</button>
           </div>
           <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Analisis', icon: 'analytics', color: 'bg-blue-100 text-blue-700', path: '/growth' },
                { label: 'Keuangan', icon: 'account_balance_wallet', color: 'bg-green-100 text-green-700', path: '/finance' },
                { label: 'Penyakit', icon: 'medical_services', color: 'bg-red-100 text-red-700', path: '/diseases' },
                { label: 'Laporan', icon: 'description', color: 'bg-orange-100 text-orange-700', path: '/recap' }
              ].map(item => (
                <button 
                  key={item.label} 
                  onClick={() => navigate(item.path)}
                  className="flex flex-col items-center gap-3 active:scale-90 transition-all"
                >
                   <div className={`w-16 h-16 rounded-[24px] ${item.color} flex items-center justify-center shadow-sm border border-black/5`}>
                      <span className="material-symbols-outlined !text-3xl">{item.icon}</span>
                   </div>
                   <span className="text-[11px] font-bold text-gray-500 uppercase">{item.label}</span>
                </button>
              ))}
           </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
