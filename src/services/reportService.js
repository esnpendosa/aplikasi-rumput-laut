import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

const rp = (v) => new Intl.NumberFormat('id-ID').format(v || 0);

const saveFileNative = async (filename, base64Data) => {
  // 1. Try to write directly to public Documents directory (requires permission on legacy systems, might fail on Android 11+)
  try {
    const result = await Filesystem.writeFile({
      path: filename,
      data: base64Data,
      directory: Directory.Documents,
      recursive: true
    });
    alert(`Berhasil! File tersimpan di: Documents/${filename}`);
    console.log('File saved in Documents:', result.uri);
    return;
  } catch (err) {
    console.warn("Failed to write to public Documents folder, attempting sandboxed External directory...", err);
  }

  // 2. Fallback to Sandboxed External Storage (100% success rate on Android 10+ without requiring any permissions!)
  try {
    const result = await Filesystem.writeFile({
      path: filename,
      data: base64Data,
      directory: Directory.External,
      recursive: true
    });
    alert(`Berhasil! File tersimpan di penyimpanan internal handphone:\n\nAndroid/data/manajemen.rumput.laut/files/${filename}\n\n(Anda dapat membukanya via File Manager)`);
    console.log('File saved in External storage:', result.uri);
  } catch (fallbackErr) {
    console.error('All storage attempts failed', fallbackErr);
    alert('Gagal menyimpan file ke penyimpanan internal. Harap periksa ruang penyimpanan HP Anda.');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// EXCEL
// ─────────────────────────────────────────────────────────────────────────────
export const exportToExcelDetailed = (data = [], filename = 'Laporan_Kopdes.xlsx') => {
  if (data.length === 0) { alert('Tidak ada data untuk diekspor.'); return; }

  const periode = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }).toUpperCase();

  const headerRows = [
    ['KOPERASI PRODUSEN KAMPUNG PERIKANAN'],
    ['BUDIDAYA RUMPUT LAUT GRESIK'],
    ['Jln. Setro Barat Desa Pangkahkulon Kec. Ujungpangkah Gresik - Jawa Timur'],
    ['No. Telp 081231617330 Email : koperasikampungrumputlaut@gmail.com'],
    [],
    ['CONTOH INPUT DATA KEUANGAN KAMI UNTUK DASAR PEMBUATAN APLIKASI'],
    ['BULAN : ' + periode],
    [],
    [
      'NO','TGL','NAMA PEKERJA','NAMA DAN LOKASI','NAMA PANDEGO',
      'HASIL RUMPUT LAUT (KERING)','','','','','','','',
      'PEMBELIAN RUMPUT LAUT KERING (STOCK)','','','',
      'BIAYA PENGADAAN RUMPUT LAUT KERING','','','','','','','',
      'PERSENTASE PANDEGO','','','',
      'PENJUALAN RUMPUT LAUT KERING KOPERASI','','','',
      'SISA STOCK RUMPUT LAUT KERING DI GUDANG KOPERASI','',''
    ],
    [
      '','','','','',
      'HASIL DARI TAMBAK SEWA','','','',
      'HASIL DARI TAMBAK PETANI','','','',
      'NILAI KG','HARGA / KG','TOTAL KG','Rp',
      'BELI DARI HASIL TAMBAK SEWA DAN PETANI','','','',
      'BAYAR PEKERJA','','','',
      '5% (DARI HASIL RUMPUT x 3.000)','TERBAYAR','','SISA RP',
      'TGL BLN','TOTAL TERJUAL KG','HARGA','RP',
      'TGL','KG','RP'
    ],
    [
      '','','','','',
      'SAK','KG','POT (Kg)','SISA (Kg)',
      'SAK','KG','POT (Kg)','SISA (Kg)',
      '','5.000','','',
      'TAGIHAN PER KG 3.000','TGL BLN','PEMBAYARAN Rp','SISA TAGIHAN',
      'TAGIHAN PER KG 2.000','TGL BLN','PEMBAYARAN RP','SISA TAGIHAN PEKERJA',
      '','TGL BLN','RP','',
      '','','','',
      '','',''
    ]
  ];

  const dataRows = data.map((log, i) => {
    const isHarvest = log.logType !== 'Sales';
    const isSewa = log.tambakType !== 'Petani';
    const rawDate = log.createdAt?.toDate ? log.createdAt.toDate() : (log.createdAt instanceof Date ? log.createdAt : new Date());
    const tgl = `${rawDate.getDate()}`;
    const shortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
    const tglBln = `${rawDate.getDate()}-${shortMonths[rawDate.getMonth()]}`;
    const sisa = log.calcSisa || 0;

    return [
      i + 1, tgl, log.userName || '-', log.sector || '-', log.pandego || '-',
      isHarvest && isSewa ? (log.sak || 0) : '',
      isHarvest && isSewa ? (log.weight || 0) : '',
      isHarvest && isSewa ? (log.potongan || 0) : '',
      isHarvest && isSewa ? sisa : '',
      isHarvest && !isSewa ? (log.sak || 0) : '',
      isHarvest && !isSewa ? (log.weight || 0) : '',
      isHarvest && !isSewa ? (log.potongan || 0) : '',
      isHarvest && !isSewa ? sisa : '',
      isHarvest ? sisa : '',
      isHarvest ? 5000 : '',
      isHarvest ? log.calcRunningTotal : '',
      isHarvest ? (sisa * 5000) : '',
      isHarvest ? log.calcTagP : '',
      isHarvest ? tglBln : '',
      isHarvest ? log.calcTagP : '',
      '-',
      isHarvest ? log.calcTagK : '',
      isHarvest ? tglBln : '',
      isHarvest ? log.calcTagK : '',
      '-',
      isHarvest ? log.calcPandego : '',
      isHarvest ? tglBln : '',
      isHarvest ? log.calcPandego : '',
      '-',
      !isHarvest ? tglBln : '',
      !isHarvest ? (log.salesKg || 0) : '',
      !isHarvest ? (log.salesPrice || 0) : '',
      !isHarvest ? ((log.salesKg || 0) * (log.salesPrice || 0)) : '',
      tglBln,
      log.calcRunningStock || 0,
      (log.calcRunningStock || 0) * 5000
    ];
  });

  const ws = XLSX.utils.aoa_to_sheet([...headerRows, ...dataRows]);
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 10 } },
    { s: { r: 3, c: 0 }, e: { r: 3, c: 10 } },
    { s: { r: 8, c: 5 }, e: { r: 8, c: 12 } },
    { s: { r: 8, c: 13 }, e: { r: 8, c: 16 } },
    { s: { r: 8, c: 17 }, e: { r: 8, c: 24 } },
    { s: { r: 8, c: 25 }, e: { r: 8, c: 28 } },
    { s: { r: 8, c: 29 }, e: { r: 8, c: 32 } },
    { s: { r: 8, c: 33 }, e: { r: 8, c: 35 } },
    { s: { r: 9, c: 5 }, e: { r: 9, c: 8 } },
    { s: { r: 9, c: 9 }, e: { r: 9, c: 12 } },
    { s: { r: 8, c: 0 }, e: { r: 10, c: 0 } },
    { s: { r: 8, c: 1 }, e: { r: 10, c: 1 } },
    { s: { r: 8, c: 2 }, e: { r: 10, c: 2 } },
    { s: { r: 8, c: 3 }, e: { r: 10, c: 3 } },
    { s: { r: 8, c: 4 }, e: { r: 10, c: 4 } },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan');

  if (Capacitor.isNativePlatform()) {
    const base64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
    saveFileNative(filename, base64);
  } else {
    XLSX.writeFile(wb, filename);
  }
};

export const exportToExcelGeneral = (dataRows = [], filename = 'Laporan.xlsx') => {
  if (dataRows.length === 0) { alert('Tidak ada data.'); return; }
  
  const ws = XLSX.utils.json_to_sheet(dataRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Laporan");

  if (Capacitor.isNativePlatform()) {
    const base64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
    saveFileNative(filename, base64);
  } else {
    XLSX.writeFile(wb, filename);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PDF
// ─────────────────────────────────────────────────────────────────────────────
export const exportToPDFDetailed = (data = [], filename = 'Laporan_Detailed.pdf') => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a2' }); 
  
  const renderContent = (imgElement = null) => {
    if (imgElement) {
      try {
        doc.addImage(imgElement, 'PNG', 15, 10, 30, 30);
      } catch (e) {
        console.warn("Failed to add image to PDF:", e);
      }
    }
    doc.setFontSize(18);
    doc.text('KOPERASI PRODUSEN KAMPUNG PERIKANAN', 50, 20);
    doc.setFontSize(14);
    doc.text('BUDIDAYA RUMPUT LAUT GRESIK', 50, 28);
    doc.setFontSize(10);
    doc.text('Jln. Setro Barat Desa Pangkahkulon Kec. Ujungpangkah Gresik - Jawa Timur', 50, 35);
    doc.text('No. Telp 081231617330 Email : koperasikampungrumputlaut@gmail.com', 50, 40);

    const body = data.map((log, i) => {
      const isHarvest = log.logType !== 'Sales';
      const isSewa = log.tambakType !== 'Petani';
      const rawDate = log.createdAt?.toDate ? log.createdAt.toDate() : (log.createdAt instanceof Date ? log.createdAt : new Date());
      const tgl = `${rawDate.getDate()}`;
      const shortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
      const tglBln = `${rawDate.getDate()}-${shortMonths[rawDate.getMonth()]}`;
      
      return [
        i + 1, tgl, log.userName || '-', log.sector || '-', log.pandego || '-',
        isHarvest && isSewa ? log.sak : '', isHarvest && isSewa ? log.weight : '', isHarvest && isSewa ? log.potongan : '', isHarvest && isSewa ? log.calcSisa : '',
        isHarvest && !isSewa ? log.sak : '', isHarvest && !isSewa ? log.weight : '', isHarvest && !isSewa ? log.potongan : '', isHarvest && !isSewa ? log.calcSisa : '',
        isHarvest ? log.calcSisa : '', '5.000', isHarvest ? log.calcRunningTotal : '', isHarvest ? rp(log.calcSisa * 5000) : '',
        isHarvest ? rp(log.calcTagP) : '', tglBln, isHarvest ? rp(log.calcTagP) : '', '-',
        isHarvest ? rp(log.calcTagK) : '', tglBln, isHarvest ? rp(log.calcTagK) : '', '-',
        isHarvest ? rp(log.calcPandego) : '', tglBln, isHarvest ? rp(log.calcPandego) : '', '-',
        !isHarvest ? tglBln : '', !isHarvest ? log.salesKg : '', !isHarvest ? log.salesPrice : '', !isHarvest ? rp(log.salesKg * log.salesPrice) : '',
        tglBln, log.calcRunningStock, rp(log.calcRunningStock * 5000)
      ];
    });

    autoTable(doc, {
      startY: 50,
      head: [
        [
          { content: 'NO', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
          { content: 'TGL', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
          { content: 'PEKERJA', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
          { content: 'LOKASI', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
          { content: 'PANDEGO', rowSpan: 3, styles: { halign: 'center', valign: 'middle' } },
          { content: 'HASIL RUMPUT LAUT (KERING)', colSpan: 8, styles: { halign: 'center' } },
          { content: 'STOCK', colSpan: 4, styles: { halign: 'center' } },
          { content: 'PENGADAAN', colSpan: 4, styles: { halign: 'center' } },
          { content: 'UPAH', colSpan: 4, styles: { halign: 'center' } },
          { content: 'PANDEGO (5%)', colSpan: 4, styles: { halign: 'center' } },
          { content: 'PENJUALAN', colSpan: 4, styles: { halign: 'center' } },
          { content: 'SISA GUDANG', colSpan: 3, styles: { halign: 'center' } }
        ],
        [
          { content: 'TAMBAK SEWA', colSpan: 4, styles: { halign: 'center' } },
          { content: 'TAMBAK PETANI', colSpan: 4, styles: { halign: 'center' } },
          { content: 'KG', rowSpan: 2 }, { content: 'HRG', rowSpan: 2 }, { content: 'TOT', rowSpan: 2 }, { content: 'RP', rowSpan: 2 },
          { content: 'TAGIHAN', colSpan: 4 }, { content: 'UPAH', colSpan: 4 }, { content: 'SHARE', colSpan: 4 },
          { content: 'TGL', rowSpan: 2 }, { content: 'KG', rowSpan: 2 }, { content: 'HRG', rowSpan: 2 }, { content: 'RP', rowSpan: 2 },
          { content: 'TGL', rowSpan: 2 }, { content: 'KG', rowSpan: 2 }, { content: 'RP', rowSpan: 2 }
        ],
        [
          'SAK', 'KG', 'POT', 'SISA', 'SAK', 'KG', 'POT', 'SISA',
          '3rb', 'TGL', 'RP', 'SISA', '2rb', 'TGL', 'RP', 'SISA', '5%', 'TGL', 'RP', 'SISA'
        ]
      ],
      body,
      theme: 'grid',
      styles: { fontSize: 6, cellPadding: 1, lineColor: [0, 0, 0], lineWidth: 0.1 },
      headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
    });

    if (Capacitor.isNativePlatform()) {
      // PDF to Base64
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      saveFileNative(filename, pdfBase64);
    } else {
      doc.save(filename);
    }
  };

  const img = new Image();
  img.onload = () => renderContent(img);
  img.onerror = () => {
    console.warn("Logo image failed to load, generating PDF without it.");
    renderContent(null);
  };
  img.src = '/logo-koperasi.png';
};
