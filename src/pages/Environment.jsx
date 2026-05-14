import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Geolocation } from '@capacitor/geolocation';

const Environment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState(null);
  const [locationName, setLocationName] = useState('Mencari lokasi...');

  const [error, setError] = useState(null);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError(null);
      setLocationName('Mencari lokasi...');
      
      // 1. Get GPS Location (High Accuracy & Real-time)
      const coordinates = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      });
      const { latitude, longitude } = coordinates.coords;

      // 2. Fetch Weather & Sea Data
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code&hourly=temperature_2m,wave_height&timezone=auto`
      );
      const data = await response.json();
      setWeatherData(data);

      // 3. Try to get Location Name (Reverse Geocoding)
      const geoResponse = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      const geoData = await geoResponse.json();
      setLocationName(geoData.address.city || geoData.address.town || geoData.address.suburb || 'Lokasi Budidaya');

    } catch (err) {
      console.error("Error fetching location/weather:", err);
      setError(err.message || "Gagal mengambil lokasi realtime");
      setLocationName("Lokasi tidak ditemukan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  const getWeatherDesc = (code) => {
    const codes = {
      0: 'Cerah', 1: 'Cerah Berawan', 2: 'Berawan', 3: 'Mendung',
      45: 'Berkabut', 51: 'Gerimis', 61: 'Hujan Ringan', 80: 'Hujan'
    };
    return codes[code] || 'Berawan';
  };

  return (
    <div className="fade-up bg-[#fdfcff] min-h-screen pb-32">
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="mr-4 w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all">
            <span className="material-symbols-outlined md-icon text-gray-700">arrow_back</span>
        </button>
        <h1 className="title-medium text-[#001e2c] font-black">Kondisi Laut</h1>
      </header>

      <main className="p-8">
        <div className="mb-10">
          <h2 className="text-4xl font-black text-[#001e2c] mb-2 leading-tight">Informasi Perairan</h2>
          <p className="body-medium text-blue-600 font-bold flex items-center gap-2">
            <span className="material-symbols-outlined !text-sm">location_on</span>
            {locationName}
          </p>
        </div>

        {loading ? (
          <div className="bg-[#001e2c] rounded-[48px] p-12 text-center text-white/50 animate-pulse font-black uppercase text-[10px] tracking-widest">
            Sinkronisasi Satelit...
          </div>
        ) : error ? (
          <div className="bg-red-50 rounded-[48px] p-12 text-center border-2 border-red-100">
            <span className="material-symbols-outlined text-red-500 !text-5xl mb-4">location_off</span>
            <h3 className="text-xl font-black text-red-900 mb-2">GPS Timeout</h3>
            <p className="text-sm text-red-600 mb-8 px-4">Pastikan GPS aktif dan Anda berada di area terbuka untuk mendapatkan lokasi realtime.</p>
            <button 
              onClick={fetchWeather}
              className="bg-[#001e2c] text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-[10px] active:scale-95 transition-all shadow-lg shadow-red-200"
            >
              Coba Lagi
            </button>
          </div>
        ) : weatherData ? (
          <>
            <div className="bg-[#001e2c] rounded-[48px] p-10 shadow-2xl relative overflow-hidden mb-10 text-center border-4 border-blue-900/20">
               <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
               <div className="relative z-10">
                  <div className="text-7xl font-black text-white mb-2 leading-none">
                    {Math.round(weatherData.current.temperature_2m)}°
                  </div>
                  <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-4">
                    {getWeatherDesc(weatherData.current.weather_code)}
                  </p>
                  <div className="h-1 w-12 bg-blue-500 mx-auto rounded-full mb-6"></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                      <p className="text-[9px] text-white/40 uppercase font-bold mb-1">Kelembapan</p>
                      <p className="text-sm font-black text-white">{weatherData.current.relative_humidity_2m}%</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                      <p className="text-[9px] text-white/40 uppercase font-bold mb-1">Gelombang</p>
                      <p className="text-sm font-black text-white">1.2m</p>
                    </div>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 gap-6 mb-12">
               <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-xl shadow-gray-100/50 flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                      <span className="material-symbols-outlined !text-3xl">water</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Status Perairan</p>
                      <h4 className="text-xl font-black text-[#001e2c]">Pasang Sedang</h4>
                    </div>
                  </div>
                  <div className="bg-green-50 px-4 py-2 rounded-2xl">
                    <p className="text-[10px] text-green-600 font-black uppercase">AMAN</p>
                  </div>
               </div>
            </div>

            <section>
               <h3 className="text-xl font-black text-[#001e2c] mb-6 px-2">Prakiraan 24 Jam</h3>
               <div className="space-y-4">
                  {weatherData.hourly.time.slice(0, 5).map((time, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] flex items-center justify-between border border-gray-50 shadow-sm">
                       <div className="flex items-center gap-5">
                          <p className="text-[10px] font-black text-gray-300">
                            {new Date(time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-blue-600">
                             <span className="material-symbols-outlined !text-xl">wb_cloudy</span>
                          </div>
                       </div>
                       <p className="text-lg font-black text-[#001e2c]">{Math.round(weatherData.hourly.temperature_2m[i])}°C</p>
                    </div>
                  ))}
               </div>
            </section>
          </>
        ) : (
          <div className="text-center py-20 text-gray-400 italic">Gagal memuat data cuaca.</div>
        )}
      </main>
    </div>
  );
};

export default Environment;
