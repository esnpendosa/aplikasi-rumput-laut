import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { exportToExcelDetailed, exportToPDFDetailed } from '../services/reportService';

const DetailedReport = ({ onMenuClick, user }) => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  useEffect(() => {
    const q = query(collection(db, "growth_logs"), orderBy("createdAt", "asc"));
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

  const handleExportExcel = () => {
    const filteredLogs = getFilteredLogs();
    exportToExcelDetailed(filteredLogs, `Backup_Laporan_${months[selectedMonth]}_${selectedYear}.xlsx`);
  };

  const handleExportPDF = () => {
    const filteredLogs = getFilteredLogs();
    exportToPDFDetailed(filteredLogs, `Laporan_Kopdes_${months[selectedMonth]}_${selectedYear}.pdf`);
  };

  const getFilteredLogs = () => {
    let runningTotalKg = 0;
    let runningStockKg = 0;

    return logs.map((log) => {
      const isHarvest = log.logType !== 'Sales';
      const sisaKg = isHarvest ? (parseFloat(log.weight) || 0) - (parseFloat(log.potongan) || 0) : 0;
      
      runningTotalKg += sisaKg;
      // Cumulative sales up to this point
      const salesUpToNow = logs
        .filter((l, idx) => logs.indexOf(log) >= idx && l.logType === 'Sales')
        .reduce((s, l) => s + (parseFloat(l.salesKg) || 0), 0);
      
      runningStockKg = runningTotalKg - salesUpToNow;

      return {
        ...log,
        calcSisa: sisaKg,
        calcRunningTotal: runningTotalKg,
        calcRunningStock: runningStockKg,
        calcTagP: sisaKg * 3000,
        calcTagK: sisaKg * 2000,
        calcPandego: (sisaKg * 3000) * 0.05
      };
    }).filter(l => {
      const date = l.createdAt?.toDate ? l.createdAt.toDate() : (l.createdAt instanceof Date ? l.createdAt : null);
      return date && date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
    });
  };

  const filteredLogs = getFilteredLogs();

  return (
    <div className="fade-up bg-white min-h-screen pb-32">
      {/* APP HEADER */}
      <header className="flex items-center px-6 h-16 w-full sticky top-0 bg-white shadow-sm z-50 border-b border-gray-100 no-print">
        <button onClick={onMenuClick} className="w-10 h-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-all mr-4">
          <span className="material-symbols-outlined md-icon text-gray-700">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">Laporan Excel Koperasi</h1>
      </header>

      <main className="p-4 sm:p-10">
        {/* EXACT KOP SURAT FROM EXCEL IMAGE */}
        <div className="mb-10 border-b-2 border-black pb-4">
           <div className="flex items-start gap-10">
              <img src="/logo-koperasi.png" alt="Logo" className="h-28 w-28 object-contain" />
              <div className="flex-1 space-y-1">
                 <h2 className="text-2xl font-bold text-black tracking-tight leading-none uppercase">KOPERASI PRODUSEN KAMPUNG PERIKANAN</h2>
                 <h3 className="text-xl font-semibold text-black leading-none uppercase">BUDIDAYA RUMPUT LAUT GRESIK</h3>
                 <p className="text-[12px] text-black font-medium">Jln. Setro Barat Desa Pangkahkulon Kec. Ujungpangkah Gresik - Jawa Timur</p>
                 <p className="text-[12px] text-black font-medium">No. Telp 081231617330 Email : koperasikampungrumputlaut@gmail.com</p>
              </div>
           </div>
        </div>

        <div className="mb-8 space-y-4 no-print">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">CONTOH INPUT DATA KEUANGAN KAMI UNTUK DASAR PEMBUATAN APLIKASI</p>
           
           <div className="grid grid-cols-2 gap-3 mb-4">
              <select className="bg-gray-100 px-4 py-4 rounded-2xl font-black text-[11px] outline-none border-none shadow-inner" value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))}>
                 {months.map((m, i) => <option key={m} value={i}>{m.toUpperCase()}</option>)}
              </select>
              <select className="bg-gray-100 px-4 py-4 rounded-2xl font-black text-[11px] outline-none border-none shadow-inner" value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))}>
                 {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
           </div>

           <div className="flex gap-3">
              <button onClick={handleExportExcel} className="flex-1 bg-[#006d3d] text-white py-4 rounded-2xl font-bold text-[11px] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm">
                 <span className="material-symbols-outlined !text-base">description</span> EXCEL
              </button>
              <button onClick={handleExportPDF} className="flex-1 bg-[#b3261e] text-white py-4 rounded-2xl font-bold text-[11px] flex items-center justify-center gap-2 active:scale-95 transition-all shadow-sm">
                 <span className="material-symbols-outlined !text-base">picture_as_pdf</span> PDF
              </button>
           </div>
        </div>

        {/* EXACT TABLE STRUCTURE FROM EXCEL IMAGE */}
        <div className="border border-black overflow-x-auto custom-scrollbar bg-white relative">
           <table className="w-full border-collapse min-w-[3500px] text-black">
              <thead>
                 <tr className="bg-white text-[10px] font-bold">
                    <th rowSpan="3" className="border border-black px-2 py-3 w-10 text-center sticky left-0 bg-white z-20">NO</th>
                    <th rowSpan="3" className="border border-black px-2 py-3 w-16 text-center sticky left-10 bg-white z-20">TGL</th>
                    <th rowSpan="3" className="border border-black px-4 py-3 text-left">NAMA PEKERJA</th>
                    <th rowSpan="3" className="border border-black px-4 py-3 text-left">NAMA DAN LOKASI</th>
                    <th rowSpan="3" className="border border-black px-4 py-3 text-left">NAMA PANDEGO</th>
                    
                    <th colSpan="8" className="border border-black px-2 py-2 text-center uppercase">HASIL RUMPUT LAUT (KERING)</th>
                    <th colSpan="4" className="border border-black px-2 py-2 text-center uppercase bg-gray-50">PEMBELIAN RUMPUT LAUT KERING (STOCK)</th>
                    <th colSpan="8" className="border border-black px-2 py-2 text-center uppercase bg-gray-50">BIAYA PENGADAAN RUMPUT LAUT KERING</th>
                    <th colSpan="4" className="border border-black px-2 py-2 text-center uppercase">PERSENTASE PANDEGO</th>
                    <th colSpan="4" className="border border-black px-2 py-2 text-center uppercase bg-gray-50">PENJUALAN RUMPUT LAUT KERING KOPERASI</th>
                    <th colSpan="3" className="border border-black px-2 py-2 text-center uppercase bg-blue-50">SISA STOCK RUMPUT LAUT KERING DI GUDANG KOPERASI</th>
                 </tr>
                 <tr className="bg-white text-[9px] font-bold">
                    <th colSpan="4" className="border border-black px-2 py-1 text-center">HASIL DARI TAMBAK SEWA</th>
                    <th colSpan="4" className="border border-black px-2 py-1 text-center">HASIL DARI TAMBAK PETANI</th>
                    <th className="border border-black px-2 py-1 text-center">NILAI KG</th>
                    <th className="border border-black px-2 py-1 text-center">HARGA/KG</th>
                    <th className="border border-black px-2 py-1 text-center bg-yellow-50">TOTAL KG</th>
                    <th className="border border-black px-2 py-1 text-center">Rp</th>
                    <th colSpan="4" className="border border-black px-2 py-1 text-center">BELI DARI HASIL TAMBAK SEWA DAN PETANI</th>
                    <th colSpan="4" className="border border-black px-2 py-1 text-center">BAYAR PEKERJA</th>
                    <th className="border border-black px-2 py-1 text-center">5% (HASIL x 3.000)</th>
                    <th colSpan="2" className="border border-black px-2 py-1 text-center text-[8px]">TERBAYAR (TGL BLN | RP)</th>
                    <th className="border border-black px-2 py-1 text-center">SISA RP</th>
                    <th className="border border-black px-2 py-1 text-center">TGL BLN</th>
                    <th className="border border-black px-2 py-1 text-center">TOTAL TERJUAL KG</th>
                    <th className="border border-black px-2 py-1 text-center">HARGA</th>
                    <th className="border border-black px-2 py-1 text-center">RP</th>
                    <th className="border border-black px-2 py-1 text-center">TGL</th>
                    <th className="border border-black px-2 py-1 text-center bg-blue-100">KG</th>
                    <th className="border border-black px-2 py-1 text-center">RP</th>
                 </tr>
                 <tr className="bg-white text-[8px] font-black">
                    <th className="border border-black px-1 py-1">SAK</th><th className="border border-black px-1 py-1">KG</th><th className="border border-black px-1 py-1">POT</th><th className="border border-black px-1 py-1">SISA</th>
                    <th className="border border-black px-1 py-1">SAK</th><th className="border border-black px-1 py-1">KG</th><th className="border border-black px-1 py-1">POT</th><th className="border border-black px-1 py-1">SISA</th>
                    <th className="border border-black px-1 py-1"></th><th className="border border-black px-1 py-1 text-gray-400 font-medium">5.000</th><th className="border border-black px-1 py-1"></th><th className="border border-black px-1 py-1"></th>
                    <th className="border border-black px-1 py-1">TAGIHAN (3rb)</th><th className="border border-black px-1 py-1">TGL BLN</th><th className="border border-black px-1 py-1">RP</th><th className="border border-black px-1 py-1">SISA</th>
                    <th className="border border-black px-1 py-1">TAGIHAN (2rb)</th><th className="border border-black px-1 py-1">TGL BLN</th><th className="border border-black px-1 py-1">RP</th><th className="border border-black px-1 py-1">SISA</th>
                    <th colSpan="17"></th>
                 </tr>
              </thead>
              <tbody>
                 {filteredLogs.length > 0 ? (
                    <>
                       {filteredLogs.map((log, index) => {
                          const isHarvest = log.logType !== 'Sales';
                          const isSewa = log.tambakType !== 'Petani';
                          const rawDate = log.createdAt?.toDate ? log.createdAt.toDate() : (log.createdAt instanceof Date ? log.createdAt : new Date());
                          const tgl = `${rawDate.getDate()}`;
                          const shortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
                          const tglBln = `${rawDate.getDate()}-${shortMonths[rawDate.getMonth()]}`;

                          return (
                             <tr key={log.id} className="text-[10px] hover:bg-gray-50">
                                <td className="border border-black px-2 py-2 text-center sticky left-0 bg-white z-10">{index + 1}</td>
                                <td className="border border-black px-2 py-2 text-center sticky left-10 bg-white z-10">{tgl}</td>
                                <td className="border border-black px-4 py-2 uppercase font-medium">{log.userName || '-'}</td>
                                <td className="border border-black px-4 py-2 uppercase italic">{log.sector || '-'}</td>
                                <td className="border border-black px-4 py-2 uppercase">{log.pandego || '-'}</td>
                                
                                {/* Tambak Sewa */}
                                <td className="border border-black px-1 py-2 text-center">{isHarvest && isSewa ? (log.sak || 0) : ''}</td>
                                <td className="border border-black px-1 py-2 text-center">{isHarvest && isSewa ? (log.weight || 0) : ''}</td>
                                <td className="border border-black px-1 py-2 text-center">{isHarvest && isSewa ? (log.potongan || 0) : ''}</td>
                                <td className="border border-black px-1 py-2 text-center font-bold bg-gray-50">{isHarvest && isSewa ? log.calcSisa : ''}</td>

                                {/* Tambak Petani */}
                                <td className="border border-black px-1 py-2 text-center">{isHarvest && !isSewa ? (log.sak || 0) : ''}</td>
                                <td className="border border-black px-1 py-2 text-center">{isHarvest && !isSewa ? (log.weight || 0) : ''}</td>
                                <td className="border border-black px-1 py-2 text-center">{isHarvest && !isSewa ? (log.potongan || 0) : ''}</td>
                                <td className="border border-black px-1 py-2 text-center font-bold bg-gray-50">{isHarvest && !isSewa ? log.calcSisa : ''}</td>

                                {/* Stock */}
                                <td className="border border-black px-2 py-2 text-center font-bold">{isHarvest ? log.calcSisa : ''}</td>
                                <td className="border border-black px-2 py-2 text-center text-gray-300">5.000</td>
                                <td className="border border-black px-2 py-2 text-center font-black bg-yellow-50">{isHarvest ? log.calcRunningTotal : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-bold">{isHarvest ? (log.calcSisa * 5000).toLocaleString('id-ID') : ''}</td>

                                {/* Pengadaan */}
                                <td className="border border-black px-2 py-2 text-center">{isHarvest ? log.calcTagP.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center">{isHarvest ? tglBln : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-bold">{isHarvest ? log.calcTagP.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center text-gray-200">-</td>

                                {/* Pekerja */}
                                <td className="border border-black px-2 py-2 text-center">{isHarvest ? log.calcTagK.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center">{isHarvest ? tglBln : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-bold">{isHarvest ? log.calcTagK.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center text-gray-200">-</td>

                                {/* Pandego */}
                                <td className="border border-black px-2 py-2 text-center font-bold">{isHarvest ? log.calcPandego.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center">{isHarvest ? tglBln : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-bold">{isHarvest ? log.calcPandego.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center text-gray-200">-</td>

                                {/* Penjualan */}
                                <td className="border border-black px-2 py-2 text-center font-black">{!isHarvest ? tglBln : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-black text-green-700 bg-green-50">{!isHarvest ? log.salesKg : ''}</td>
                                <td className="border border-black px-2 py-2 text-center">{!isHarvest ? log.salesPrice.toLocaleString('id-ID') : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-black">{!isHarvest ? (log.salesKg * log.salesPrice).toLocaleString('id-ID') : ''}</td>

                                {/* Sisa Gudang */}
                                <td className="border border-black px-2 py-2 text-center font-black">{!isHarvest ? tglBln : ''}</td>
                                <td className="border border-black px-2 py-2 text-center font-black bg-blue-100">{log.calcRunningStock}</td>
                                <td className="border border-black px-2 py-2 text-center font-black">{(log.calcRunningStock * 5000).toLocaleString('id-ID')}</td>
                             </tr>
                          );
                       })}
                       {/* TOTAL ROW */}
                       <tr className="text-[10px] font-black bg-gray-50">
                          <td colSpan="5" className="border border-black px-4 py-4 text-right">TOTAL KESELURUHAN</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType!=='Petani').reduce((s,l)=>s+(l.sak||0), 0)}</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType!=='Petani').reduce((s,l)=>s+(l.weight||0), 0)}</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType!=='Petani').reduce((s,l)=>s+(l.potongan||0), 0)}</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType!=='Petani').reduce((s,l)=>s+(l.calcSisa||0), 0)}</td>
                          
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType==='Petani').reduce((s,l)=>s+(l.sak||0), 0)}</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType==='Petani').reduce((s,l)=>s+(l.weight||0), 0)}</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType==='Petani').reduce((s,l)=>s+(l.potongan||0), 0)}</td>
                          <td className="border border-black px-1 py-4 text-center">{filteredLogs.filter(l=>l.logType!=='Sales'&&l.tambakType==='Petani').reduce((s,l)=>s+(l.calcSisa||0), 0)}</td>
                          
                          <td className="border border-black px-2 py-4 text-center bg-yellow-100">{filteredLogs[filteredLogs.length-1]?.calcRunningTotal}</td>
                          <td colSpan="21" className="border border-black"></td>
                       </tr>
                    </>
                 ) : (
                    <tr><td colSpan="36" className="text-center py-20 text-gray-300 italic">Data tidak ditemukan untuk periode ini.</td></tr>
                 )}
              </tbody>
           </table>
        </div>
      </main>
    </div>
  );
};

export default DetailedReport;
