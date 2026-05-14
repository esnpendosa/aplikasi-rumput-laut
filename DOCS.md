# Buku Panduan & Dokumentasi Teknis (v2.5)
## Platform Manajemen Rumput Laut - Kopdes Merah Putih

Dokumen ini berisi panduan penggunaan, use case, dan flowchart sistem yang telah disesuaikan dengan fitur keamanan berbasis peran (Role-Based Access Control).

---

### 1. Use Case Diagram (Pembaruan Fitur)
Diagram ini menunjukkan pemisahan tugas yang tegas antara Petani dan Pengurus.

```mermaid
graph LR
    subgraph "Aktor"
        P[Petani]
        AD[Pengurus/Admin]
    end

    subgraph "Sistem Kopdes Merah Putih"
        UC1([Login & Kelola Profil])
        UC2([Catat Aktivitas Budidaya])
        UC3([Lihat Riwayat Pribadi])
        UC4([Pantau Cuaca & Pasang Surut])
        UC5([Catat Keuangan Mandiri])
        
        UC6([Manajemen Anggota CRUD])
        UC7([Rekap Produksi Global Excel])
        UC8([Pantau Keuangan Seluruh Anggota])
        UC9([Kelola Log & Audit Data])
        UC10([Pengaturan Master Data])
    end

    P --- UC1
    P --- UC2
    P --- UC3
    P --- UC4
    P --- UC5

    AD --- UC1
    AD --- UC2
    AD --- UC6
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
1.  **Identitas Otomatis**: Setiap laporan yang Anda buat (di menu **Catat Aktivitas**) akan otomatis tersimpan atas nama Anda. Pastikan nama di profil sudah benar.
2.  **Mencatat Aktivitas**:
    *   Gunakan tombol **+** di pojok kanan bawah halaman **Riwayat**.
    *   Pilih **Petak/Lokasi** yang sesuai dengan lahan Anda.
3.  **Keuangan Mandiri**: Gunakan menu **Uang & Laba** untuk mencatat arus kas pribadi. Data ini membantu Anda menghitung laba-rugi setiap musim panen.
4.  **Akses Terbatas**: Anda tidak dapat melihat data anggota lain, menghapus data laporan yang sudah masuk, atau mengubah pengaturan sistem koperasi.

#### **B. Untuk Pengurus (Admin)**
1.  **Manajemen Anggota**: Gunakan menu **Anggota** untuk menambah atau menghapus petani. Hanya Anda yang memiliki wewenang mengelola akun koperasi.
2.  **Audit Laporan**:
    *   Buka **Rekap Koperasi** untuk melihat total produksi dan mengunduh laporan Excel.
    *   Buka **Kelola Data** untuk memantau atau memperbaiki log aktivitas jika ada kesalahan input.
3.  **Monitoring Keuangan**: Di menu **Uang & Laba**, Anda dapat melihat laporan keuangan dari seluruh anggota untuk memantau kesejahteraan ekonomi komunitas.
4.  **Pengaturan Master**: Anda memiliki kendali penuh di menu **Pengaturan** untuk mengubah daftar petak lahan atau jenis kegiatan sesuai kebijakan koperasi.

---

### 4. Spesifikasi Keamanan & Teknologi
*   **Keamanan**: Implementasi *Route Protection* (Petani tidak bisa mengakses link admin).
*   **Database**: Firebase Firestore dengan *Composite Index* untuk kecepatan filter data.
*   **UI/UX**: Desain Glassmorphism yang dioptimalkan untuk visibilitas tinggi di luar ruangan.

---
*Dokumen ini diperbarui secara otomatis oleh Muhammad as'ad muhibbin akbar untuk proyek Kopdes Merah Putih.*
