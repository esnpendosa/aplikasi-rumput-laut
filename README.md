# Kopdes Merah Putih - Manajemen Rumput Laut
Platform manajemen budidaya rumput laut yang dirancang untuk membantu petani dalam pencatatan aktivitas lapangan dan membantu pengurus koperasi dalam rekapitulasi laporan produksi secara real-time.

## 🚀 Fitur Utama
- **Dashboard Petani**: Ringkasan cuaca, suhu laut, dan status produksi terakhir.
- **Catat Aktivitas**: Input data berat, panjang, dan kondisi rumput laut per sektor/petak.
- **Analisis Pertumbuhan**: Grafik performa budidaya untuk memantau tren produksi.
- **Manajemen Anggota**: Pengurus dapat mengelola data anggota koperasi (CRUD).
- **Rekap Laporan**: Ekspor data laporan produksi ke format Excel (.xlsx) dan PDF.
- **Keuangan Mandiri**: Pencatatan arus kas (pemasukan & pengeluaran) untuk anggota.
- **Info Cuaca Real-time**: Integrasi cuaca laut dan pasang surut via Open-Meteo API.

## 📱 Mobile (Android)
Aplikasi ini mendukung platform Android menggunakan **Capacitor**.

### Fitur Mobile Khusus:
- **GPS Real-time**: Mendapatkan koordinat lokasi budidaya langsung dari HP.
- **Ekspor Laporan**: Laporan Excel/PDF disimpan langsung ke folder *Documents* perangkat.
- **Offline Ready**: Akses data tetap lancar di area pesisir.

### Cara Membangun APK:
1. Pastikan Java JDK 17 dan Android SDK sudah terpasang.
2. Jalankan script otomatis yang sudah disediakan:
   ```powershell
   .\build-apk.bat
   ```
3. File APK akan tersedia di: `android\app\build\outputs\apk\debug\app-debug.apk`

## 💻 Teknologi
- **Frontend**: React.js & Vite
- **Styling**: Tailwind CSS & Glassmorphism UI
- **Backend**: Firebase Firestore & Authentication
- **Mobile**: Capacitor (Android)
- **Tools**: XLSX (Export Excel), jsPDF (Export PDF), Open-Meteo API

## 📖 Dokumentasi & Manual Book
Panduan lengkap penggunaan aplikasi, Use Case, dan Flowchart sistem dapat dilihat pada file:
**[DOCS.md](./DOCS.md)**

## ⚙️ Cara Menjalankan Lokal
1. Clone repository:
   ```bash
   git clone https://github.com/esnpendosa/aplikasi-rumput-laut.git
   ```
2. Install dependensi:
   ```bash
   npm install
   ```
3. Jalankan aplikasi:
   ```bash
   npm run dev
   ```

---
*Dikembangkan untuk kemajuan koperasi rumput laut Indonesia.*
