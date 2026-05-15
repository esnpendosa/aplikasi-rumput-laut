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

### Cara Membangun APK (Android):

#### 1. Prasyarat Sistem
Sebelum membangun APK, pastikan perangkat Anda sudah terpasang:
- **Node.js** (LTS version)
- **Java JDK 17** (Penting: Harus versi 17 untuk kompatibilitas Gradle)
- **Android Studio & SDK** (Pastikan *Command Line Tools* juga terpasang)

#### 2. Persiapan Lingkungan (Environment Variables)
Pastikan variabel berikut sudah dikonfigurasi di sistem Anda:
- `JAVA_HOME`: Path ke folder JDK 17.
- `ANDROID_HOME`: Path ke folder Android SDK.

#### 3. Langkah-Langkah Build:

**A. Menggunakan Script Otomatis (Windows)**
Jalankan file batch berikut untuk proses build satu kali klik:
```powershell
.\build-apk.bat
```
> [!NOTE]
> Jika muncul error "Java not found", buka file `build-apk.bat` dan sesuaikan path `JAVA_HOME` dan `ANDROID_HOME` dengan lokasi instalasi di komputer Anda.

**B. Cara Manual (Command Line)**
Jika Anda ingin menjalankan langkah demi langkah:
1. **Build Web Assets**:
   ```bash
   npm run build
   ```
2. **Sinkronisasi Capacitor**:
   ```bash
   npx cap sync
   ```
3. **Build APK via Gradle**:
   ```powershell
   cd android
   .\gradlew assembleDebug
   ```

#### 4. Lokasi File APK
Setelah build selesai, file APK dapat diambil di:
`android\app\build\outputs\apk\debug\app-debug.apk`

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
