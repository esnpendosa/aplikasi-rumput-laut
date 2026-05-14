# Buku Panduan & Dokumentasi Teknis (v3.0)
## Platform Manajemen Rumput Laut - Kopdes Merah Putih

Dokumen ini berisi panduan penggunaan, use case, dan flowchart sistem yang telah disesuaikan dengan fitur keamanan berbasis peran (Role-Based Access Control) dan integrasi Mobile Android.

---

### 1. Use Case Diagram (Mobile Ready)
Diagram ini menunjukkan pemisahan tugas yang tegas antara Petani dan Pengurus, mencakup fitur mobile seperti GPS dan Ekspor File.

```mermaid
graph LR
    subgraph "Aktor"
        P[Petani]
        AD[Pengurus/Admin]
    end

    subgraph "Sistem Kopdes Merah Putih"
        UC1([Login & Kelola Profil])
        UC2([Catat Aktivitas + GPS Lokasi])
        UC3([Lihat Riwayat & Grafik Pertumbuhan])
        UC4([Pantau Cuaca & Kondisi Laut])
        UC5([Catat Keuangan & Laba])
        UC6([Ekspor Laporan PDF/Excel ke HP])
        
        UC7([Manajemen Anggota CRUD])
        UC8([Rekap Produksi Global Koperasi])
        UC9([Pantau Keuangan Komunitas])
        UC10([Kelola Log & Audit Data])
    end

    P --- UC1
    P --- UC2
    P --- UC3
    P --- UC4
    P --- UC5
    P --- UC6

    AD --- UC1
    AD --- UC2
    AD --- UC7
    AD --- UC8
    AD --- UC9
    AD --- UC10
```

---

### 2. Flowchart Sistem (Logika Peran)

#### A. Alur Akses Menu & Keamanan
```mermaid
flowchart TD
    A[Mulai] --> B{Login Akun?}
    B -- Ya --> C[Dashboard Utama]
    C --> D{Pilih Menu}
    
    D -- Aktivitas/Riwayat/Cuaca --> E[Akses Terbuka untuk Semua]
    
    D -- Manajemen Anggota/Rekap/Setting --> F{Role == Pengurus?}
    F -- Ya --> G[Akses Diberikan]
    F -- Tidak --> H[Blokir Akses & Kembali ke Beranda]
    
    D -- Keuangan --> I{Role == Pengurus?}
    I -- Ya --> J[Tampilkan Seluruh Keuangan Anggota]
    I -- Tidak --> K[Tampilkan Keuangan Pribadi Saja]
```

---

### 3. Manual Book (Panduan Pengguna)

#### **A. Untuk Petani (Anggota)**
1.  **Identitas Otomatis**: Setiap laporan budidaya otomatis tersimpan atas nama Anda.
2.  **Mencatat Aktivitas & GPS**:
    *   Klik tombol **+** di halaman **Riwayat**.
    *   Sistem akan meminta izin lokasi. Izinkan agar koordinat GPS petak Anda tersimpan otomatis.
3.  **Ekspor File di HP**:
    *   Gunakan tombol **Download PDF/Excel** di halaman Laporan.
    *   Di Android, file akan tersimpan di folder **Documents** atau **Downloads**.
4.  **Info Cuaca**: Dashboard menampilkan suhu laut dan prakiraan cuaca dari Open-Meteo untuk membantu Anda merencanakan waktu melaut.

#### **B. Untuk Pengurus (Admin)**
1.  **Manajemen Anggota**: Menu **Anggota** untuk registrasi petani baru atau menonaktifkan akun.
2.  **Analisis Global**:
    *   **Rekap Koperasi**: Melihat total panen seluruh anggota dalam periode tertentu.
    *   **Grafik Produksi**: Memantau tren pertumbuhan rumput laut secara kolektif.
3.  **Audit Data**: Jika ada kesalahan input oleh petani, pengurus dapat memperbaiki data melalui menu **Kelola Log**.

---

### 4. Panduan Instalasi APK (Android)
Karena aplikasi ini belum diunggah ke Play Store, ikuti langkah berikut:
1.  Dapatkan file `app-debug.apk` dari pengurus.
2.  Buka file tersebut di HP.
3.  Jika muncul pesan "Blocked by Play Protect", klik **"Install Anyway"** (Tetap Instal).
4.  Berikan izin **Location** dan **Storage** agar fitur GPS dan Ekspor berfungsi normal.

---
*Dokumen ini diperbarui untuk mendukung fitur Mobile Capacitor.*
