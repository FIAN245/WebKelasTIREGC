# WebKelasTIREGC - Portal Informasi Akademik & Hub Skripsi

WebKelasTIREGC adalah portal informasi resmi kelas Teknik Informatika - Reguler C Universitas Muhadi Setiabudi (UMUS). Aplikasi web statis dengan kapabilitas dinamis ini dirancang sebagai pusat komando terpadu untuk mengelola informasi perkuliahan, pelacakan tugas akademik, serta pusat persiapan skripsi dan semester akhir secara real-time.

## Fitur Utama

* **Hub Portal Skripsi & Semester Akhir (`skripsi.html`)**
  Halaman khusus persiapan tugas akhir periode 2026/2027 yang dilengkapi bilah penyaringan cepat (*quick-filter tabs*). Halaman ini menghimpun lima banner bidang fokus tema penelitian (Deep Learning, Machine Learning, Sistem Pendukung Keputusan, Desain Animasi & Game Dev, serta Distributed Computing), direktori dosen pembimbing dan penguji, serta pusat unduhan berkas pedoman dan templat dokumen.
* **Timeline Skripsi Real-Time**
  Visualisasi alur pelaksanaan skripsi 12 tahap yang mengevaluasi rentang tanggal (`start_date` dan `end_date`) secara otomatis terhadap waktu sistem lokal untuk menampilkan indikator status tahapan (*Selesai*, *Sedang Aktif*, *Mendekati H-14*, atau *Akan Datang*).
* **Panel Admin Tanpa Backend (Serverless CRUD)**
  Dilengkapi dasbor administrasi bawaan (`admin.html`) berbasis autentikasi GitHub Personal Access Token (PAT). Panel ini memfasilitasi operasi CRUD (Create, Read, Update, Delete) untuk jadwal, pengumuman, tugas, serta seluruh kategori data pada Portal Skripsi (timeline, tema, dosen, dan berkas) langsung ke `data.json` melalui GitHub REST API.
* **Sinkronisasi Dasbor Analitik & Hero Banner Dinamis**
  Halaman beranda menampilkan banner video latar belakang (*looping*) dengan rotasi kutipan tematik, dipadukan dengan dasbor statistik yang menghitung total tugas, tugas selesai, tugas berjalan, tenggat terdekat, serta bilah kemajuan (*progress bar*) interaktif secara real-time.
* **Sistem Manajemen & Pengurutan Tugas Otomatis**
  Sistem mengekstrak batas waktu (*deadline*) dari basis data untuk mengklasifikasikan tugas ke dalam status *Proses* atau *Selesai*, mengurutkan tenggat terdekat di posisi teratas, menyajikannya dalam antarmuka akordeon (buka-tutup), serta menyinkronkan maksimal dua tugas paling mendesak ke komponen *Tugas Upcoming* di beranda.
* **Animasi Antarmuka dengan GSAP**
  Menggunakan GSAP (GreenSock Animation Platform) untuk menghasilkan transisi elemen navigasi, kartu statistik, dan daftar konten yang halus serta responsif di berbagai ukuran layar.

## Teknologi yang Digunakan

Arsitektur sistem ini dibangun seutuhnya pada lingkungan Client-Side untuk menjamin latensi rendah, kemudahan deployment melalui CDN, dan pemeliharaan server nol (*zero maintenance*).

* **Struktur Representasi & Tampilan**: HTML5, CSS3, Tailwind CSS (via integrasi CDN)
* **Logika Inti & Interaktivitas**: Vanilla JavaScript (ES6+), Fetch API, Evaluasi Objek Waktu (`Date`)
* **Mesin Animasi & Antarmuka Admin**: GSAP (GreenSock Animation Platform), SweetAlert2
* **Penyimpanan Data Struktural**: JSON (`data.json`)
* **Pengiriman Konten & Hosting**: GitHub Pages & Tencent Cloud EdgeOne Pages
* **Integrasi Pihak Ketiga**: GitHub REST API (Infrastruktur Panel Admin)

## Struktur Direktori

```text
WebKelasTIREGC/
 |-- img/               # Direktori aset gambar statis dan video latar belakang
 |-- data.json          # Basis data primer (Identitas, Jadwal, Tugas, Pengumuman, Skripsi)
 |-- index.html         # Beranda utama, Hero Banner, Dasbor Analitik, dan Tugas Upcoming
 |-- tugas.html         # Repositori tugas komprehensif dengan antarmuka akordeon
 |-- skripsi.html       # Portal Skripsi (5 Tema, Timeline Real-Time, Dosen, Pusat Berkas)
 |-- profil.html        # Informasi identitas kelas, daftar mata kuliah, dan pengembang
 |-- admin.html         # Panel Admin untuk manajemen seluruh data melalui GitHub API
 |-- style.css          # Lembar gaya inti untuk tata letak, animasi, dan tema visual
 |-- main.js            # Sentralisasi skrip JavaScript (DOM, Fetch API, Kalkulasi Waktu)
 |-- README.md          # Dokumentasi teknis proyek
