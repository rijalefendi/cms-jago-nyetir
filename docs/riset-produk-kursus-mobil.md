# Riset produk, status MVP, dan spesifikasi landing page pengelolaan kursus mobil

Rangkuman awal: 10 November 2026. Pembaruan riset bisnis: 19 November 2026.
**Sinkronisasi kode terbaru, benchmark landing page kompetitor via browser, dan
spesifikasi landing page: 30 November 2026.**

Dokumen ini merangkum riset produk, aturan bisnis pelaku kursus mengemudi,
status aktual frontend di workspace saat ini, serta **fondasi lengkap pembuatan
landing page publik** (arsitektur informasi, alur konversi, penanganan keberatan,
copywriting siap pakai, dan batas sistem desain antara halaman pemasaran vs CMS).

**Keputusan yang disarankan sekarang:** fondasi alur operasional owner/staff di
frontend live—termasuk perubahan status sesi (`Terkonfirmasi`, `Selesai`,
`Dibatalkan`, `Tidak hadir`), deteksi bentrok jadwal, jam layanan, zona waktu
WIB/WITA/WIT, dan panduan persiapan 4 langkah—**sudah tersedia di kode**. Fokus
berikutnya adalah: (1) memverifikasi alur tersebut end-to-end terhadap backend
dan menyepakati aturan kuota dengan calon pilot, serta (2) membuka pintu masuk
publik lewat landing page yang jujur dengan rute `/demo` interaktif yang terpisah
dari halaman login `/login`.

## 1. Arah produk dan batas penilaian

- **Produk:** aplikasi operasional multi-tenant untuk usaha kursus mobil.
- **Pengguna aktif v1:** owner dan staff (instruktur menjadi kandidat tahap
  berikutnya bila pilot menuntut pelaporan mandiri). **Murid adalah data yang
  dikelola, bukan pengguna yang wajib membuat akun atau mengunduh aplikasi.**
- **Tenant:** satu usaha/kursus per keanggotaan akun pada v1. Role adalah
  kewenangan seseorang di dalam usaha tersebut (`owner` atau `staff`).
- **Tujuan pengembang saat ini:** belajar backend Go melalui masalah operasional
  nyata dengan pilot kecil yang benar-benar terpakai harian, bukan mengejar
  klaim pertumbuhan SaaS besar sebelum validasi.
- **Penawaran awal:** akses awal gratis (*early access* / pilot terbatas) untuk
  fitur operasional inti dengan opsi bantuan setup awal. Batas kuota gratis
  jangka panjang dan waktu peluncuran paket berbayar belum dikunci.
- **Identitas merek di kode:** antarmuka (`src/LoginLayout.tsx`,
  `src/DashboardShell.tsx`), penyimpanan panduan onboarding, dan kontak bantuan
  (`hello@atursetir.com` di `src/SupportModal.tsx`) secara konsisten memakai
  **AturSetir** (meskipun nama folder repositori masih `cms-jago-nyetir`).
  Ketersediaan domain produksi dan pendaftaran merek dagang tetap harus
  diverifikasi sebelum promosi berbayar.

**Alur inti yang berjalan di kode saat ini:**

Owner membuat profil & jam layanan sekolah (`WIB` / `WITA` / `WIT`) → menyiapkan
paket, instruktur, dan mobil → staff/owner mencatat murid & mendaftarkan paket →
menjadwalkan sesi dengan pemeriksaan transmisi, jam buka, sisa kuota, dan
bentrok jadwal → memperbarui pelaksanaan sesi (`Terkonfirmasi`, `Selesai`,
`Dibatalkan`, `Tidak hadir`) → memantau agenda hari ini, sisa kuota murid, dan
sesi lewat yang belum diperbarui.

**Cara membaca status implementasi:**

- **Ada di kode:** ada komponen, tampilan, validasi, dan pemanggilan endpoint
  untuk kemampuan tersebut di frontend. Belum otomatis berarti integrasi server
  produksi sudah diuji end-to-end pada sesi dokumentasi ini.
- **Parsial:** sebagian alur tersedia di frontend, tetapi masih ada aturan bisnis
  atau tindak lanjut lintas layar yang belum tertutup.
- **Belum ada:** tidak ditemukan alur/komponen terkait di berkas frontend.
- Demo lokal (`src/DemoDashboard.tsx`) dan aplikasi live (`src/live.tsx`) dinilai
  terpisah; simulasi lokal berlabel contoh bukan bukti kesiapan backend.

## 2. Main concern: pilih satu alur yang tuntas

Jangan menyalin seluruh fitur ERP besar ke dalam MVP atau menjanjikannya di
landing page. Jadwal yang tidak saling tumpang tindih, sisa hak sesi murid yang
jelas, dan antrean sesi yang belum diperbarui jauh lebih bernilai daripada
marketplace kursus, modul teori SIM, dashboard penuh grafik kosmetik, atau AI.

Positioning inti untuk halaman publik dan pendekatan pilot:

> Aplikasi operasional untuk pengelola kursus mobil: jadwal latihan rapi, sisa
> pertemuan murid jelas, dan owner serta admin bekerja dari catatan yang sama
> tanpa mewajibkan murid membuat akun.

## 3. Kompetitor dan pembanding produk

Sumber berikut berasal dari halaman produk/fitur/harga vendor dan studi kasus
lokal. Klaim pemasaran vendor bukan bukti jumlah pelanggan aktif atau kualitas
implementasi internal mereka.

### Indonesia

| Pembanding | Yang terlihat dari sumber publik | Pelajaran dan keterbatasan |
| --- | --- | --- |
| **DriverBridge** [S1] | Memperkenalkan diri sebagai sistem manajemen sekolah mengemudi yang menggantikan formulir kertas dan paraf fisik. Mencakup profil & progres siswa, validasi/komentar instruktur, serta laporan admin; siswa memiliki akses baca. | Pembanding khusus kursus mengemudi lokal, tetapi menyertakan login siswa dan tampil sebagai portal masuk internal tanpa halaman pemasaran komersial yang terbuka untuk pendaftaran mandiri. |
| **Bukujanji** [S15] | Memasarkan sistem booking dan manajemen kelas untuk lembaga kursus & learning center di Indonesia: jadwal mingguan, kuota per sesi, kehadiran, daftar tunggu, dan pembayaran mulai Rp 249.000/bulan per outlet. | **Pembanding tidak langsung** (fokus kelas/studio, bukan penugasan pasangan instruktur + mobil transmisi manual/matic), tetapi menjadi acuan paling kuat untuk cara menjelaskan perpindahan dari WhatsApp/Excel ke pengelola kursus di Indonesia. |
| **Talenta Jaya, studi kasus sistem** [S2] | Membahas pendaftaran/pembayaran yang terpisah antar-cabang, jadwal belum terpusat, serta progres belajar belum terstruktur. | Bukti masalah operasional nyata pada lembaga lokal, **bukan vendor SaaS pembanding**. |
| **LPK Jeftco Jepara, studi kasus** [S16] | Skripsi membahas jadwal kursus yang dicatat manual serta usulan aplikasi untuk jadwal, mobil, laporan, dan pengingat. | Bukti masalah pencatatan jadwal & mobil pada satu lembaga, **bukan produk komersial aktif**. |

### Luar negeri

| Produk | Fitur dan contoh copy asli | Strategi penawaran yang terlihat |
| --- | --- | --- |
| **Drive Scout** [S3, S4] | Jadwal, siswa, kendaraan, staff, dan pembayaran. *"Everything you need in one place. Goodbye admin overload."* | Berbasis permintaan demo (*Get Demo*), konten edukasi blog, serta harga berbasis jumlah pengguna + biaya setup. Menjual pengurangan beban admin. |
| **Total Drive** [S5–S7] | Kalender, data murid, progres, pengingat, dan pengelolaan multi-instruktur. *"A suite of tools for you to manage and grow your driving school."* | Menggabungkan *Contact Sales* dan trial 30 hari, bantuan impor data/migrasi di hari yang sama, serta jaminan uang kembali. |
| **Teachworks** [S8–S10] | Jadwal, billing, izin pengguna, paket, dan pengelolaan kendaraan. *"Save Time"*, *"Reduce No-Shows"*, *"Reduce Headaches"*. | Halaman vertikal khusus *driving school*, trial mandiri, serta biaya dasar ditambah pemakaian *student-lesson*. |
| **Zutobi Instructor** [S11] | Operasional sekolah dan kurikulum materi mengemudi. *"Run the school without the paperwork."* | Demo/trial, impor data, pelatihan staff, dan bundling operasional dengan materi belajar. |
| **SimplyBook.me** [S12, S13] | Booking, paket, pembayaran, dan pengingat. *"Maximise your schedule and simplify your business"*. | Pendaftaran mandiri, kuota gratis terbatas, dan upgrade menurut kapasitas/fitur; mengizinkan pencatatan manual tanpa booking publik. |

### Kesimpulan strategi penawaran dan pesan produk

1. **Jual ketenangan operasional, bukan istilah teknis.** Pengelola kursus peduli
   pada siapa mengajar siapa, memakai mobil apa, berapa sisa pertemuan murid, dan
   jadwal mana yang belum dikonfirmasi—bukan istilah *multi-tenant*, *PostgreSQL*,
   atau *Go backend*.
2. **Turunkan hambatan pindah dari cara lama.** Total Drive dan Bukujanji
   menonjolkan kemudahan migrasi awal (bantuan setup/contoh jadwal). Di AturSetir,
   kombinasikan panduan persiapan 4 langkah di dalam aplikasi dengan opsi
   pendampingan input awal untuk peserta pilot.
3. **Akses gratis harus memiliki batas ekspektasi yang jujur.** Jelaskan bahwa
   akses awal saat ini gratis tanpa biaya langganan selama masa pilot/versi awal,
   tanpa menjanjikan "gratis selamanya tanpa batas" sebelum biaya layanan terukur.
4. **Tanpa akun murid adalah keuntungan operasional yang harus dinyatakan jelas.**
   Banyak pemilik kursus enggan memakai aplikasi karena takut murid (terutama
   orang tua/pekerja sibuk) malas mengunduh aplikasi baru. Penjelasan bahwa
   cukup owner/admin yang mencatat sementara komunikasi murid tetap lewat
   WhatsApp seperti biasa justru membuang hambatan adopsi terbesar.
5. **Sertakan penjelas kategori tepat di sebelah merek.** Nama **AturSetir**
   perlu selalu didampingi frasa spesifik seperti *"aplikasi pengelolaan jadwal &
   kuota kursus mobil"*.

### Alur admin menambahkan paket ke murid

| Produk dan sumber | Alur yang didokumentasikan | Batas temuan |
| --- | --- | --- |
| [AutoviaTest](https://school.autoviatest.com/guide/schools) | Admin membuat murid di Students; lalu dari profil murid membuka Packages → Assign Package. | Paket disiapkan lebih dulu; form tambah murid tidak langsung menggabungkan pembelian paket. |
| [Software for Driving School](https://softwarefordrivingschool.com/manual/enrollments/) | Buat murid dan paket terlebih dahulu, lalu buka Enrollments untuk membuat enrollment. | Pendaftaran publik dapat menyatukan keduanya, tetapi alur admin tetap memisahkan entitas murid dan enrollment. |
| [Pinkapple ERP](https://docs.pinkapple-erp.com/guide/driving/learner-enrollment-to-certificate.html) | Pilih murid di Students, lalu buat enrollment di menu Enrollments. | Cakupan ERP luas; menu terpisah terlalu berat untuk MVP kursus kecil. |
| [DriversEdPro](https://driversedpro.com/help/enroll-a-student) | Admin membuka Students → Add Student; alur publik memilih kelas saat mendaftar. | Tidak merinci apakah form internal memilih paket pada layar yang sama. |

**Status di AturSetir saat ini (`src/StudentsPage.tsx`):** aplikasi menyimpan
murid terlebih dahulu, lalu langsung menawarkan langkah tambah paket dari detail
murid, dan setelah paket aktif tersimpan langsung menawarkan pintasan **Buat
jadwal** ke menu Jadwal dengan murid dan paket terpilih otomatis. Rantai ini
menjaga pemisahan data (`student` vs snapshot `enrollment`) tanpa memaksa staff
mencari menu terpisah.

## 3A. Riset bisnis lokal: variasi aturan operasional kursus mobil

Contoh publik berikut (ditelusuri 19 November 2026) menunjukkan keragaman aturan
kursus mengemudi di Indonesia yang memengaruhi cara penjadwalan dan perhitungan
kuota bekerja:

| Sumber primer | Yang dipublikasikan | Implikasi untuk produk & landing page |
| --- | --- | --- |
| [Satria Driving Center, FAQ](https://www.sdc.co.id/faq/) [S17] | Perubahan/pembatalan jadwal diminta melalui admin setidaknya 24 jam sebelumnya. | Perubahan jadwal oleh staff adalah pekerjaan rutin; aplikasi wajib memudahkan ubah jam/tanggal dan pencatatan alasan batal. |
| [Dirgantara Jaya](https://www.dirgantarajaya.com/) [S18] | Cabang Putri Tunggal menerbitkan batas batal minimal 5 jam (terlambat dihitung 1 pertemuan), masa berlaku 3 bulan, durasi ~60 menit. Pendaftaran cabang pusat via admin WhatsApp. | Tiap kursus punya tenggat pembatalan berbeda; jangan mengklaim aplikasi menggantikan kebijakan internal kursus, dan jangan menganggap seluruh kursus lokal belum mengenal sistem digital. |
| [ASRI, ketentuan pendaftaran](https://kursusasri.co.id/stdregchk.php?pakej=Manual+10+Jam+Automatic+2+Jam+Weekday) [S19] | Menyebut absensi latihan, pemberitahuan sehari sebelumnya, tanpa kabar dianggap telah belajar, serta penghentian latihan bila pembayaran melewati batas. | Kehadiran, kuota sesi, dan status bayar saling berkaitan di lapangan. Karena v1 belum mencatat cicilan/DP, landing page harus jujur bahwa pencatatan pembayaran masih dilakukan terpisah oleh kasir/admin kursus. |
| [Arrahman KJ, FAQ](https://kursusmengemudiarrahmankj.com/) [S20] | Durasi reguler 60–120 menit per pertemuan, VIP 120–240 menit; layanan antar-jemput menurut jarak cabang. | Durasi per pertemuan fleksibel antar-paket (sudah didukung field `session_duration_minutes` 1–1439 menit di AturSetir); jeda antar-jemput di jalan tetap perlu diperhatikan staff saat memilih jam mulai. |

**Catatan aturan kuota saat ini:** kontrak aplikasi menghitung status `Menunggu
konfirmasi`, `Terkonfirmasi`, dan `Selesai` sebagai pemegang kuota paket,
sedangkan `Dibatalkan` dan `Tidak hadir` melepaskan/tidak memotong kuota
terjadwal serta tidak dihitung sebagai latihan selesai. Jika calon pilot
menerapkan aturan "tidak hadir menghanguskan 1 pertemuan", kesepakatan cara
pencatatannya harus dipastikan saat onboarding pilot—jangan menjanjikan aturan
hangus otomatis di landing page sebelum kontrak backend mendukung pemisahan
antara "sesi selesai dilatih" vs "kuota hangus karena tidak hadir".

## 3B. Benchmark landing page kompetitor via browser (30 November 2026)

Inspeksi langsung menggunakan browser dilakukan pada 30 November 2026 terhadap 4
halaman publik pembanding untuk memetakan struktur halaman pemasaran, jenis bukti
produk, penanganan keberatan, dan hubungan visual antara landing page dengan
dashboard aplikasi di dalamnya.

| Situs yang diinspeksi | Struktur Hero & CTA | Urutan Section & Penanganan Keberatan | Bukti Kepercayaan (*Trust*) & Hubungan Visual dengan App |
| --- | --- | --- | --- |
| **DriveScout** (`drivescout.com`) [S3] | H1 berfokus posisi (*"The #1 All-In-One App Designed Specifically for Driving Schools!"*). CTA primer `Get Demo`, sekunder `Learn More` (ke `/pricing`), serta `Login` di navbar menuju subdomain aplikasi. Hero memakai foto jalan/HP; UI aplikasi muncul tepat di section ke-2. | Header lengket → Hero → Mockup MacBook + iPhone (`The App`) → 6 blok manfaat bisnis (hemat waktu, profit, pembayaran, dukungan gratis, akses lintas perangkat) → Newsletter → Artikel blog → CTA penutup. | Tidak memasang logo klien atau kutipan testimoni di beranda; kepercayaan dibangun lewat tangkapan layar kalender nyata & artikel domain. **Visual:** Landing page memakai kanvas putih/abu terang lapang dengan tombol hijau daun; dashboard di mockup memakai warna hijau brand yang sama di bilah atas, tetapi bagian dalamnya berupa grid kalender padat dengan label status warna-warni. |
| **Total Drive** (`totaldrive.co.uk/driving-school-software/`) [S6] | H1 segmen (*"Driving Schools"*), subteks pemantauan performa sekolah. CTA hero `Contact Sales`, sementara header/footer menyediakan `Log in` dan `Start Trial` (30 hari). | Header → Hero biru geometris → Poin metrik + mockup iPhone statistik instruktur → Video penjelasan → 4 tab fitur berdasarkan pemangku kepentingan (`Owners & Staff`, `Connected Pupils`, dll.) → **6 akordeon keberatan** (*Migration support* terbuka otomatis, keamanan akun, garansi uang kembali) → Karusel 10 ulasan → Footer. | Bukti sangat kuat: UI mobile nyata, video, ulasan bernama, dan tawaran impor data di hari yang sama. **Visual:** Landing page memakai blok warna biru tua/oranye yang ekspresif dan ruang kosong lebar; layar aplikasi di dalamnya tampil bersih berlatar putih dengan aksen biru senada dan indikator hijau progres. |
| **DriverBridge** (`driverbridge.minori.co.id`) [S1] | H1 sambutan portal (*"Selamat Datang di DriverBridge"*), deskripsi pengganti formulir kertas. Hanya ada tombol `Masuk` / `Masuk ke Sistem` ke `/login`; tidak ada tombol demo, daftar, atau kontak. | Bar bahasa + `Masuk` → Satu kartu vertikal di tengah layar berisi monogram `DB`, 5 poin centang fitur, 3 poin peran (`Admin`, `Instruktur`, `Siswa`), dan tombol login. Tidak ada FAQ atau penjelasan alur mulai. | **Anti-pola untuk akuisisi publik:** tanpa tangkapan layar/komponen jadwal, tanpa rute coba sendiri, dan tanpa jawaban atas keberatan bisnis, pengunjung luar tidak punya alasan atau jalur untuk mencoba produk. |
| **Bukujanji** (`app.bukujanji.com/id/sistem-booking/kelas`) [S15] | Label pembuka spesifik (*"UNTUK PENGELOLA LEARNING CENTER & LEMBAGA KURSUS"*), H1 eksplisit kategori bisnis + ringkasan manfaat & harga mulai. CTA primer `Jadwalkan Demo`, sekunder `Lihat Fitur Lengkap` (`#fitur`). | Header → Hero → 3 kartu masalah (admin WA/Excel manual, jadwal bentrok, kelas penuh) → **Tabel perbandingan *"Cara lama vs Setelah pindah"*** (6 baris operasional) → Kutipan studi kasus → 6 kartu fitur inti → **Ilustrasi komponen jadwal mingguan `Sen–Min`** → 5 langkah cara kerja → Harga transparan per outlet → Penjelasan alur mendalam & batas fitur → 11 akordeon FAQ → CTA penutup. | **Acuan terbaik untuk konteks Indonesia:** selain studi kasus lokal, kekuatan utamanya adalah **kejujuran radikal** (*"bukan janji roadmap — semuanya fitur yang sudah ada hari ini"* ditambah pengungkapan jujur fitur yang belum didukung). **Visual:** Landing page putih/abu sangat lega dengan aksen ungu konsisten, lalu menampilkan pratinjau grid jadwal mingguan HTML/CSS yang memakai bahasa badge status asli produk (`kuota 8/10`, amber `PENUH`). |

### Pelajaran langsung untuk landing page AturSetir

1. **Hindari jebakan halaman kartu tunggal ala DriverBridge.** Pengelola kursus
   yang belum mengenal AturSetir butuh melihat bentuk jadwal, pelacakan sisa
   kuota, dan cara mulai sebelum diminta membuat akun atau masuk.
2. **Adopsi pola tabel *"Cara Lama vs Cara Baru"* dan kejujuran cakupan ala
   Bukujanji.** Karena AturSetir belum memiliki testimoni pelanggan atau klaim
   persentase penghematan terukur, kepercayaan paling kuat datang dari:
   - perbandingan konkret cara kerja sehari-hari (buku tulis/chat WA tercecer vs
     agenda & sisa kuota terpusat),
   - jaminan bahwa seluruh tampilan di halaman sudah berjalan hari ini, dan
   - keterusterangan mengenai apa yang sudah dicakup v1 vs apa yang tetap dipegang
     kasir kursus (seperti penerimaan pembayaran/DP tanpa potongan transaksi).
3. **Manfaatkan keunggulan yang tidak dimiliki kompetitor demo-tertutup:** repo
   ini **sudah memiliki `DemoDashboard` interaktif di browser**. Membukanya di
   rute `/demo` memberi calon pemilik kursus kesempatan mencoba menjadwalkan
   murid dalam 10 detik tanpa harus menyerahkan email atau menunggu jadwal
   presentasi.
4. **Tangani ketakutan pindah sistem sejak halaman depan** (terinspirasi akordeon
   *Migration support* Total Drive & 5 langkah Bukujanji) dengan menampilkan
   urutan persiapan 4 langkah yang memang sudah ada di `OnboardingGuide` aplikasi.

## 4. Prioritas MVP dan status aktual di repo (30 November 2026)

Status berikut diperbarui berdasarkan pembacaan kode lokal terkini (`src/main.tsx`,
`src/auth-ui.tsx`, `src/live.tsx`, `src/StudentsPage.tsx`, `src/DashboardShell.tsx`,
`src/SupportModal.tsx`, `src/LoginLayout.tsx`, `src/style.css`, dan `design.md`).

### Ringkasan enam prioritas operasional

| Prioritas MVP | Implementasi demo lokal (`/demo` / tanpa env live) | Implementasi frontend live (`src/live.tsx` & auth) | Kesimpulan saat ini (tanpa mengaudit server Go berjalan) |
| --- | --- | --- | --- |
| **1. Akun, profil sekolah, zona waktu, dan akses tim** | Pemilih sekolah contoh di browser (`localStorage`); simulasi profil sekolah berlabel demo; tanpa login server. | Registrasi owner (`/register`), login (`/login`), lupa/reset sandi (`/forgot-password`), Turnstile opsional, gate `Pengaturan Sekolah` (`WIB`, `WITA`, `WIT` + jam buka hari kerja/akhir pekan), serta undangan & pencabutan akses staff oleh owner (`/dashboard/staff`, `/auth/invitation`). Modal bantuan `hello@atursetir.com` tersedia di shell. | **Sudah lengkap di FE untuk owner & staff.** Zona waktu tidak lagi terkunci ke WITA. Pengiriman email nyata dan otorisasi per-tenant tetap wajib diuji terhadap backend target. |
| **2. Murid, paket, pendaftaran paket, dan hak sesi** | CRUD murid & paket (termasuk simulasi diskon demo), progres sesi, dan riwayat jadwal. | CRUD paket (`Matic`/`Manual`, jumlah pertemuan, durasi `1–1439` menit, harga normal; tanpa diskon di v1 live), CRUD murid, tambah snapshot enrollment paket, tampilan progres server (`completed_sessions`, `scheduled_sessions`, `remaining_sessions`), sesi berikutnya, riwayat lintas halaman, serta rantai **Tambah murid → Tambah paket → Buat jadwal**. | **Siap dipakai pilot yang memakai model pertemuan berdurasi tetap per paket.** Belum ada fitur koreksi manual saldo sesi di luar perubahan status sesi, dan enrollment bukan bukti pelunasan uang. |
| **3. Instruktur dan mobil beserta kompatibilitas transmisi** | CRUD, cari/urut/paginasi, aktif/nonaktif, serta pelindung edit/hapus bila terkait jadwal. | Komponen `ServerCrudPage` bersama untuk Instruktur & Mobil (`Matic`/`Manual`, status aktif/nonaktif, pelindung gagal hapus `23503` bila terpakai riwayat sesi), ditambah filter otomatis resource aktif yang sesuai transmisi paket saat membuat jadwal. | **Dasar operasional siap.** Belum ada kalender blok cuti/servis per jam/tanggal; ketidaktersediaan sementara saat ini dijaga lewat status aktif atau pemeriksaan jadwal manual oleh staff. |
| **4. Jadwal, ubah waktu, pembatalan, dan penutupan hasil sesi** | Kalender mingguan/harian/daftar, cek bentrok lokal, dan aksi perubahan status. | Agenda terkelompok per tanggal (mengikuti zona waktu sekolah) dengan filter kalender (`Hari ini`, `Minggu ini`, `1 bulan terakhir`, tanggal tunggal, atau rentang kustom maks. 31 hari) + filter status. Form tambah/ubah sesi memeriksa jam operasional sekolah, batas lewat tengah malam, kecocokan transmisi, sisa kuota, dan bentrok murid/instruktur/mobil. **Edit sesi aktif kini sudah mendukung perubahan status ke `Menunggu konfirmasi`, `Terkonfirmasi`, `Selesai`, `Dibatalkan` (dengan pihak & catatan pembatal), dan `Tidak hadir`**, menolak tanggal masa depan untuk `Selesai`/`Tidak hadir`, serta menangani kunci sesi final (`session_status_locked`). | **Penghalang lama di FE sudah tertutup.** Yang perlu dipastikan sebelum pilot memakai data nyata adalah pengujian end-to-end dengan API Go dan kecocokan aturan kuota kursus saat murid batal mendadak atau tidak hadir. |
| **5. Ruang kerja instruktur mandiri di HP** | Tidak terpisah; tampilan responsif berlaku untuk seluruh dashboard admin. | Belum ada role login `instructor` yang membatasi tampilan hanya ke jadwal miliknya sendiri. Dashboard live sudah responsif untuk dipakai owner/staff melalui browser HP. | **Belum ada sebagai role mandiri.** Untuk pilot tahap awal, laporan selesai/tidak hadir dari instruktur dicatat oleh staff/owner di dashboard (baik dari PC maupun HP). Jangan menjanjikan login khusus instruktur di landing page sebelum role ini dibangun. |
| **6. Ringkasan harian, tindak lanjut, dan panduan mulai** | Metrik ringkasan, agenda, antrean tindak lanjut contoh, dan laporan sederhana. | `Beranda` menampilkan 2 metrik API (`Menunggu konfirmasi` hari ini & `Sesi lewat` belum diperbarui 30 hari terakhir), daftar `Agenda hari ini`, panel `Perlu ditindaklanjuti` (klik baris langsung membuka `Jadwal` di tanggal tersebut), serta komponen `OnboardingGuide` 4 langkah (`Paket → Instruktur → Mobil → Murid → Jadwal`) yang memandu sekolah baru tanpa mengunci layar secara paksa. | **Sangat layak ditonjolkan sebagai nilai jual utama di landing page.** Antrean khusus "murid masih punya sisa kuota tetapi belum punya jadwal berikutnya" belum dipisah di Beranda (masih dicek melalui halaman Murid). |

### Celah rute publik saat ini (alasan teknis mengapa perlu pembaruan rute untuk landing page)

Pada `src/main.tsx` dan `src/auth-ui.tsx` saat ini:
- Ketika variabel environment Supabase belum diisi (`liveConfigured === false`), membuka `/` langsung merender `<DemoDashboard />`.
- Ketika variabel environment Supabase aktif di produksi (`liveConfigured === true`) dan pengunjung belum login, membuka `/` langsung merender halaman `<Login />`, sehingga:
  1. tidak ada halaman pengenalan produk di `/`, dan
  2. `<DemoDashboard />` sama sekali tidak dapat diakses oleh calon pengguna yang ingin mencoba simulasi sebelum mendaftar.

Oleh karena itu, saat membangun landing page nanti, rute publik perlu dipisah tegas:
- `/` → Landing page publik (jika pengguna sudah memiliki sesi login aktif, arahkan ke `/dashboard/home` atau tampilkan tombol `Buka Dashboard`).
- `/demo` → `<DemoDashboard />` berlabel simulasi lokal (selalu bisa dibuka publik meskipun `liveConfigured === true`, tanpa mencampur sesi live).
- `/login`, `/register`, `/forgot-password`, `/auth/callback`, `/auth/invitation` → alur autentikasi yang sudah ada.
- `/dashboard/*` → ruang kerja operasional terautentikasi (`home`, `sessions`, `students`, `instructors`, `vehicles`, `packages`, `settings`, `staff`).

## 5. Tiga pembeda produk yang didukung bukti kode

Hanya tiga poin berikut yang boleh menjadi janji utama di landing page karena
ketiganya sudah benar-benar diwakili implementasi saat ini:

| Pembeda | Bukti nyata di aplikasi hari ini | Batas klaim agar tetap jujur |
| --- | --- | --- |
| **1. Murid tidak perlu ikut repot bikin akun** | Seluruh alur pendaftaran murid, paket, dan jadwal dikelola internal oleh owner & staff (`src/StudentsPage.tsx`, `src/live.tsx`). | Jangan mengklaim ada portal murid atau pengiriman WhatsApp otomatis; sampaikan bahwa admin tetap menghubungi murid lewat cara yang biasa dipakai kursus. |
| **2. Jadwal dicek terhadap jam buka, transmisi, dan bentrok sebelum tersimpan** | Form jadwal memfilter instruktur & mobil aktif sesuai transmisi paket (`Matic`/`Manual`), menghitung jam selesai otomatis dari durasi paket, menolak jam di luar operasional sekolah, dan menolak bentrok murid/instruktur/mobil. | Jangan mengklaim "100% mustahil terlambat di jalan"; jeda perjalanan antar-jemput atau kemacetan tetap diatur oleh staff saat memilih jam mulai. |
| **3. Sisa pertemuan murid dan sesi yang belum dibereskan langsung terlihat** | Detail murid memisahkan `Selesai`, `Terjadwal`, dan `Sisa kuota`; `Beranda` menyorot jadwal hari ini yang masih `Menunggu konfirmasi` serta `Sesi lewat` 30 hari terakhir yang statusnya belum ditutup. | Jelaskan dengan jujur bahwa pada versi awal ini pencatatan uang DP/pelunasan masih dipegang kasir/rekening kursus masing-masing, belum digabung ke akuntansi aplikasi. |

## 6. Spesifikasi landing page, copywriting, dan arsitektur visual

Bagian ini menjadi acuan tunggal saat mengimplementasikan landing page publik
**AturSetir** agar pesan pemasaran, alur konversi, dan tampilan visualnya tajam,
jujur, serta tidak merusak sistem desain CMS yang sudah berjalan.

### 6.1 Strategi konversi dan pemilihan CTA

Hindari memasang dua tombol yang bermakna sama atau membingungkan pengunjung
antara pendaftaran mandiri vs pendekatan pilot. Gunakan kombinasi berikut
(**Opsi A — direkomendasikan** karena memaksimalkan aset `DemoDashboard` yang
sudah jadi sekaligus tetap membuka pintu registrasi dan pendampingan pilot):

- **CTA Primer (`Coba Demo Interaktif` → `/demo`):** Pengunjung langsung mencoba
  simulasi penjadwalan kursus mobil di browser dengan data contoh, tanpa wajib
  isi email atau kartu kredit. Di dalam pita atas `/demo`, sediakan tautan jelas
  `Daftar Akun Kursus` (`/register`) bagi yang sudah cocok.
- **CTA Sekunder (`Daftar Akun Gratis` → `/register`):** Untuk pemilik kursus
  yang langsung ingin menyiapkan profil kursusnya sendiri lewat panduan 4 langkah.
- **Tautan Navigasi Atas:** `Fitur` (`#fitur`), `Cara Kerja` (`#cara-kerja`),
  `FAQ` (`#faq`), `Masuk` (`/login`), dan tombol `Coba Demo` (`/demo`).
- **Jalur Pendampingan Pilot (di bagian Akses Awal & Footer):** Sediakan kontak
  langsung (`mailto:hello@atursetir.com` atau nomor WhatsApp resmi founder jika
  sudah disiapkan) khusus bagi pemilik kursus yang ingin dibantu memasukkan data
  paket, instruktur, dan mobil awal bersama pengembang.

*(Catatan alternatif: jika sebelum peluncuran publik Anda ingin membatasi akses
hanya untuk peserta pilot terkurasi, CTA Sekunder dapat diganti menjadi `Ajukan
Pilot Gratis` ke kontak langsung, namun `/demo` tetap dipertahankan sebagai CTA
Primer agar calon pilot melihat produk nyata lebih dulu.)*

### 6.2 Urutan 7 section landing page dan copywriting siap pakai

Aturan penulisan & tata letak yang wajib dipatuhi saat implementasi:
- **Hero wajib muat penuh di layar awal desktop (`min-h-[100dvh]` maks, padding
  atas proporsional):** judul maksimal 2 baris, subteks maksimal 20 kata, kedua
  tombol CTA langsung terlihat tanpa *scroll*.
- **Dilarang memakai tanda pisah panjang (*em-dash* `—`), klaim persentase
  karangan (*"hemat 80% waktu"*), logo klien fiktif, atau kutipan testimoni
  rekaan.**
- **Maksimal 1 label kecil huruf kapital (*eyebrow*) per 3 section** agar halaman
  tidak terasa seperti cetakan template AI.
- **Variasikan tata letak antar-section** (jangan mengulang pola 3 kartu identik
  atau selang-seling kiri-kanan lebih dari dua kali berturut-turut).

---

#### Section 1: Navigasi Atas (1 Baris, Tinggi 64–72px)
- **Kiri:** Ikon setir kuning + wordmark **AturSetir.**
- **Tengah (desktop):** `Masalah & Solusi` · `Fitur` · `Cara Kerja` · `FAQ`
- **Kanan:** Tautan teks `Masuk` (`/login`) + Tombol primer `Coba Demo` (`/demo`)

---

#### Section 2: Hero (Tata Letak Split Kiri-Teks / Kanan-Pratinjau Komponen Jadwal)
- **Eyebrow (1 dari jatah halaman):** `UNTUK PENGELOLA USAHA KURSUS MOBIL`
- **Headline (H1):**
  > Jadwal latihan rapi. Sisa pertemuan murid selalu jelas.
- **Subteks (19 kata):**
  > Kelola jadwal murid, instruktur, dan mobil Matic atau Manual di satu tempat
  > tanpa mewajibkan murid membuat akun.
- **Tombol Aksi:**
  - Primer: `Coba Demo Interaktif` (`/demo`)
  - Sekunder: `Daftar Akun Gratis` (`/register`)
- **Aset Visual Kanan (Bukan gambar dekoratif abstrak & bukan *mockup* palsu):**
  Komponen pratinjau antarmuka nyata bergaya kartu `Beranda` & `Jadwal` AturSetir
  (menampilkan contoh `Agenda hari ini`, indikator `Terkonfirmasi` / `Menunggu
  konfirmasi`, pasangan instruktur + mobil `Matic`, serta chip `Sisa kuota: 6
  pertemuan`, diberi keterangan kecil jujur `Contoh tampilan agenda operasional`).

---

#### Section 3: Kontras Operasional — *"Cara Lama vs Bersama AturSetir"* (Tabel / Grid Perbandingan 2 Kolom)
- **Judul Section (tanpa eyebrow):**
  > Berhenti mencocokkan jadwal dari buku tulis dan chat yang tercecer
- **Subteks:**
  > Dibangun khusus untuk ritme kerja admin dan pemilik kursus mengemudi harian.

| Pekerjaan harian di kursus | Saat catatan masih terpisah | Setelah memakai AturSetir |
| --- | --- | --- |
| **Mencari slot kosong instruktur & mobil** | Bolak-balik mengecek buku jadwal dan chat grup sebelum berani mengiyakan jam latihan murid. | Sistem menyaring instruktur & mobil aktif sesuai transmisi paket dan menolak jadwal yang bentrok atau di luar jam buka. |
| **Menghitung sisa pertemuan murid** | Menghitung ulang coretan absensi dari awal setiap kali murid bertanya sisa hak latihannya. | Detail murid memisahkan otomatis jumlah sesi `Selesai`, `Terjadwal`, dan `Sisa kuota` dari paket yang diambil. |
| **Menangani jadwal lewat yang lupa ditutup** | Pertemuan minggu lalu menggantung tanpa kejelasan apakah murid jadi latihan, batal, atau tidak hadir. | Panel `Perlu ditindaklanjuti` menyorot sesi lewat 30 hari terakhir yang statusnya belum diperbarui. |
| **Koordinasi antara owner dan admin** | Catatan hanya dipegang satu HP atau satu buku meja resepsionis; owner sulit memantau dari luar lokasi. | Owner dan staff masuk dengan akun masing-masing ke ruang kerja sekolah yang sama dari komputer maupun HP. |

---

#### Section 4: Tiga Pilar Kapabilitas Produk (Tata Letak Bento Asimetris 3 Sel)
- **Judul Section (tanpa eyebrow):**
  > Fokus pada tiga hal yang menjaga operasional kursus tetap tertib
- **Sel 1 (Lebar / Utama — Penjadwalan & Perlindungan Bentrok):**
  - **Judul:** `Jadwalkan sesi sesuai transmisi dan durasi paket`
  - **Isi:** Pilih murid dan paketnya; jam selesai dihitung otomatis mengikuti
    durasi pertemuan paket. Pilihan instruktur dan mobil otomatis menyesuaikan
    transmisi `Manual` atau `Matic`, lengkap dengan pengecekan jam operasional
    sekolah (`WIB`, `WITA`, atau `WIT`).
  - **Visual pendamping:** Cuplikan baris jadwal dengan contoh peringatan bentrok
    resource yang jelas dalam bahasa Indonesia.
- **Sel 2 (Pelacakan Hak Sesi & Pembatalan Berjejak):**
  - **Judul:** `Riwayat kuota dan alasan batal tercatat rapi`
  - **Isi:** Setiap perubahan status ke `Terkonfirmasi`, `Selesai`, `Tidak hadir`,
    atau `Dibatalkan` (beserta pihak pembatal Murid/Sekolah dan catatannya)
    langsung memperbarui progres paket murid. Sesi yang sudah final dikunci agar
    riwayat tidak berubah tanpa sengaja.
- **Sel 3 (Konteks Latar Gelap `#212121` — Tanpa Beban untuk Murid):**
  - **Judul:** `Murid cukup datang latihan, tidak perlu install aplikasi`
  - **Isi:** Jangan memaksa murid atau orang tua membuat akun baru hanya untuk
    kursus beberapa minggu. Seluruh pencatatan rapi di tangan tim Anda, sementara
    konfirmasi ke murid tetap luwes lewat WhatsApp kursus seperti biasa.

---

#### Section 5: Cara Mulai dalam 4 Langkah (Horizontal / Vertikal Bernomor Selaras `OnboardingGuide`)
- **Eyebrow (2 dari jatah halaman):** `PERSIAPAN CEPAT`
- **Judul Section:**
  > Siap menjadwalkan murid pertama dalam empat langkah
- **Langkah (persis mengikuti panduan nyata di dalam aplikasi):**
  1. **Atur profil & paket kursus:** Tentukan nama kursus, zona waktu (`WIB`,
     `WITA`, atau `WIT`), jam layanan hari kerja/akhir pekan, lalu buat daftar
     paket pertemuan (`Manual` / `Matic` beserta durasinya).
  2. **Catat instruktur & mobil aktif:** Masukkan daftar instruktur dan unit
     mobil latihan beserta transmisinya.
  3. **Daftarkan murid & paketnya:** Simpan nama serta nomor telepon murid, lalu
     tambahkan paket aktif yang diambil.
  4. **Mulai kelola jadwal harian:** Buat jadwal latihan, pantau agenda hari ini,
     dan undang akun staff admin bila penjadwalan dikerjakan bersama tim.

---

#### Section 6: Transparansi Akses Awal & FAQ Keberatan Pengelola Kursus
- **Blok Transparansi Penawaran (Kartu/Panel Kontras Hangat `#FFF9EA`):**
  - **Judul:** `Akses awal gratis selama tahap pengembangan pilot`
  - **Penjelasan jujur:** Saat ini AturSetir dapat digunakan tanpa biaya
    langganan dan tanpa potongan biaya transaksi. Seluruh fitur yang tertulis di
    halaman ini sudah berjalan di aplikasi hari ini, bukan janji fitur masa depan.
    Bagi pengelola kursus yang ingin mencoba untuk operasional nyata, kami juga
    menyediakan bantuan memasukkan data paket, instruktur, dan mobil awal.
- **Daftar Pertanyaan Umum (Akordeon FAQ 7 Pertanyaan Kunci):**
  1. **Apakah murid kursus wajib mengunduh aplikasi atau membuat akun?**
     Tidak. AturSetir dirancang khusus untuk kerja internal pemilik kursus dan
     staff admin. Murid tetap berkomunikasi dengan admin Anda seperti biasa.
  2. **Kami masih memakai buku tulis atau Excel. Apakah sulit mulai memakainya?**
     Tidak perlu memindahkan seluruh arsip tahun-tahun lama. Anda cukup mengisi
     paket aktif, daftar instruktur, unit mobil, lalu mulai mencatat murid yang
     sedang aktif berjalan. Jika membutuhkan bantuan setup awal, hubungi kami.
  3. **Bagaimana dengan pembayaran DP atau cicilan murid?**
     Pada versi saat ini, pembayaran tetap diterima dan dicatat langsung oleh
     kasir atau rekening kursus Anda seperti biasa (tanpa perantara payment
     gateway dan tanpa potongan komisi). AturSetir menyimpan harga paket sebagai
     referensi pendaftaran dan berfokus menjaga ketepatan kuota pertemuan serta
     jadwal latihan.
  4. **Bagaimana jika murid membatalkan jadwal atau pindah jam latihan?**
     Selama sesi belum berstatus final, admin dapat mengubah tanggal/jam sesi
     atau membatalkannya dengan mencatat siapa pihak pembatal (`Murid` atau
     `Sekolah`) beserta alasannya. Kuota sesi yang dibatalkan tidak dihitung
     sebagai latihan selesai.
  5. **Apakah instruktur memiliki login sendiri?**
     Saat ini akses akun difokuskan untuk `Owner` dan `Staff` admin (dapat dibuka
     melalui browser komputer maupun HP). Konfirmasi selesai atau tidak hadirnya
     latihan diperbarui oleh admin berdasarkan laporan instruktur.
  6. **Apakah mendukung kursus di luar wilayah WITA (misalnya Jawa/Sumatera atau Indonesia Timur)?**
     Ya. Setiap sekolah dapat mengatur zona waktunya sendiri ke `WIB`, `WITA`,
     atau `WIT` melalui Pengaturan Sekolah, dan seluruh kalender serta batas
     hari ini mengikuti zona waktu tersebut.
  7. **Apakah data murid dan jadwal kursus saya tercampur dengan kursus lain?**
     Tidak. Setiap usaha kursus memiliki ruang kerja terpisah, dan hanya pemilik
     serta staff yang diundang oleh pemilik kursus tersebut yang dapat mengakses
     datanya.

---

#### Section 7: Penutup Konversi (Bottom CTA) & Footer Ringkas
- **Judul Penutup:**
  > Lihat sendiri apakah alurnya cocok dengan cara kerja kursus Anda
- **Subteks:**
  > Buka simulasi interaktif langsung di browser tanpa daftar, atau buat akun
  > sekolah Anda sekarang.
- **Tombol Aksi:** `Coba Demo Interaktif` (`/demo`) + `Daftar Akun Gratis` (`/register`)
- **Footer:** Wordmark `AturSetir.` · Deskripsi satu baris · Tautan `Coba Demo`,
  `Masuk`, `Daftar`, serta kontak bantuan `hello@atursetir.com`.

### 6.3 Klaim yang tetap dilarang di landing page

- Persentase efisiensi tanpa pengukuran nyata (*"Hemat 80% waktu admin"*, *"Omzet
  naik 2x"*).
- Klaim *"Bebas bentrok 100% di lapangan"* tanpa menyebut bahwa jeda perjalanan
  antar-jemput tetap bergantung pada pengaturan jam oleh admin.
- Klaim *"Semua urusan keuangan & administrasi beres"* padahal pencatatan DP,
  cicilan, dan gaji instruktur belum termasuk cakupan v1.
- Klaim *"Terintegrasi WhatsApp otomatis"* sebelum ada pengiriman pesan resmi.
- Menjanjikan *"Ruang kerja mandiri khusus login instruktur"* sebelum fitur role
  instruktur benar-benar dirilis.

### 6.4 Hubungan desain Landing Page vs CMS/App dan aturan palet warna

#### Prinsip umum industri: *"Satu DNA Brand, Dua Mode Ergonomi"* (*Siblings, Not Twins*)

Dalam praktik standar produk SaaS B2B (baik global seperti Linear, Stripe,
DriveScout, dan Total Drive maupun lokal seperti Bukujanji), halaman landing page
dan halaman CMS/dashboard **tidak dibuat kembar identik dalam kepadatan tata
letak**, tetapi **wajib berbagi identitas merek yang sama** agar pengguna tidak
merasa pindah ke produk asing saat klik `Masuk` atau `Coba Demo`.

`design.md` di repositori ini secara eksplisit dirancang untuk **mode kerja
harian yang padat** (`14px` teks dasar, `28px` H1, `12px` sel tabel, sidebar
tetap `250px`, tanpa ruang pamer visual). Menyalin mentah-mentah ukuran tersebut
ke landing page akan menghasilkan halaman kaku seperti portal internal, sementara
mengubah `src/style.css` demi landing page akan merusak komponen dan pengujian UI
dashboard.

| Dimensi Desain | Yang WAJIB SAMA dengan `design.md` (Kontinuitas Brand) | Yang WAJIB BERBEDA di Landing Page (Mode Pemasaran) |
| --- | --- | --- |
| **Tipografi** | Pasangan font yang sama: `Montserrat` (800) khusus wordmark `AturSetir.` + `Source Sans 3` untuk seluruh judul dan teks baca. | Skala lebih berani dan mudah dipindai cepat: H1 Hero `40–52px` (mobile `30–34px`), H2 section `28–34px`, teks paragraf `16–18px` dengan lebar baca maks `60–65ch`. |
| **Geometri & Ikon** | Sudut membulat yang konsisten (`10px` tombol, `16–20px` panel/bingkai) dan keluarga ikon `Hugeicons` garis bulat (*stroke rounded*). | Tombol CTA hero boleh memiliki ukuran sedikit lebih lega (`min-height: 48px`, `padding: 12px 22px`, teks `14–15px`) dibanding tombol tabel `12px` di CMS. |
| **Tata Letak & Kepadatan** | Suasana bersih, tenang, kontras tajam, tanpa gradien ungu/neon dan tanpa *glassmorphism* berlebihan. Jembatan visualnya mengikuti panel kiri `src/LoginLayout.tsx`. | Navigasi atas satu baris (tanpa sidebar), jarak vertikal antar-section lega (`72–104px` desktop, `48–64px` mobile), maks `1200–1280px` kontainer tengah. |
| **Komponen Bukti Produk** | Cuplikan jadwal, badge status (`Terkonfirmasi`, `Menunggu konfirmasi`, `Selesai`), dan chip kuota di dalam ilustrasi memakai token warna persis milik CMS. | Hanya tampilkan potongan komponen yang relevan dengan pesan section (bukan menjejalkan seluruh tabel 10 kolom ke dalam hero). |
| **Arsitektur Berkas CSS** | Mengambil custom properties `:root` (`--brand-yellow`, `--action-primary`, `--surface-subtle`, dll.) dari `src/style.css`. | Seluruh kelas tata letak landing page diisolasi di berkas terpisah (mis. `src/landing.css` dengan awalan `.lp-*`) agar tidak menimpa selektor global `h1`, `.btn`, atau `.panel` milik dashboard. |

#### Aturan warna: gunakan **3 Keluarga Warna Brand (60-30-10) + Token Pendukung**, bukan 3 kode hex kaku

Membatasi tampilan pemasaran ke **3 keluarga warna brand** adalah keputusan yang
tepat agar halaman terlihat fokus, **asalkan** tetap menyertakan gradasi netral
dan warna status semantik dari `src/style.css`:

1. **60% Kanvas Netral Hangat (Dominan Ruang Baca):**
   - `--surface-subtle` (`#F7F6F3`) dan `--surface-default` (`#FFFFFF`) sebagai
     latar utama bergantian antar-section, didampingi `--surface-warm`
     (`#FFF9EA`) untuk blok transparansi/catatan penting dan `--border-subtle`
     (`#E7E2D8`) sebagai pemisah tipis.
2. **30% Struktur & Aksi Arang Gelap (Kontras & Kewibawaan):**
   - `--action-primary` / `--text-primary` (`#212121`, hover `#363636`) untuk
     judul utama, tombol CTA primer (teks putih `#FFFFFF`), serta maksimal satu
     blok kontras gelap (selaras panel kiri `LoginLayout.tsx`).
   - `--text-muted` (`#626464`) wajib dipakai untuk subteks dan keterangan agar
     hirarki judul vs isi jelas (jangan menyamakan semua teks menjadi hitam pekat).
3. **10% Aksen Identitas Kuning (Penanda Fokus, Bukan Teks di Atas Putih):**
   - `--brand-yellow` (`#FFD21A`) dan `--brand-yellow-soft` (`#FFF3BE`) dipakai
     terukur pada ikon merek, sorotan kata kunci di atas latar gelap `#212121`,
     atau *chip* penanda langkah.
   - **Larangan aksesibilitas:** Jangan pernah menulis teks berwarna `#FFD21A`
     di atas latar putih/terang (kontras hanya ~1,44:1, gagal WCAG AA). Setiap
     permukaan kuning wajib dipasangkan dengan teks/ikon gelap `#212121`.
   - Hindari memadukan blok besar kuning murni `#FFD21A` dan hitam `#212121`
     secara berulang tanpa ruang putih/abu hangat karena akan memberi kesan pita
     peringatan proyek (*hazard tape*).
4. **Khusus di dalam Komponen Pratinjau UI Aplikasi:**
   - Pertahankan token status semantik dari `src/style.css` (`#177245` / `#E5F3E9`
     hijau selesai/terkonfirmasi, `#946200` / `#FFF3BE` amber menunggu konfirmasi,
     `#B42318` / `#FEF3F2` merah sesi lewat/bentrok) hanya pada elemen cuplikan
     jadwal agar pengunjung langsung menangkap kejelasan status operasional.

## 7. Strategi pilot, penawaran gratis, dan pembelajaran backend

### Akuisisi awal yang selaras dengan landing page

Landing page berfungsi sebagai **alat bantu kredibilitas dan saringan mandiri**
saat Anda menghubungi pemilik kursus, bukan pengganti percakapan langsung dengan
calon pilot:

1. Hubungi sekitar lima usaha kursus mobil (kini bisa mencakup wilayah `WIB`,
   `WITA`, maupun `WIT`). Minta mereka menceritakan kejadian terakhir saat jadwal
   berubah mendadak atau murid menanyakan sisa pertemuan.
2. Kirimkan tautan landing page / `/demo` agar owner dan admin penjadwal bisa
   melihat alur nyata (`Murid → Paket → Jadwal → Perubahan Status → Progres`)
   sebelum atau sesudah pertemuan singkat.
3. Pilih satu–dua usaha pertama yang bersedia melibatkan **admin penyusun jadwal
   harian**, bukan hanya owner yang sekadar memuji tampilan.
4. Bantu memasukkan data paket, instruktur, dan mobil awal, lalu amati pemakaian
   nyata selama dua minggu operasional.

### Hal yang tetap wajib divalidasi bersama calon pilot (bukan ditebak dari kode)

- Apakah paket mereka murni per pertemuan berdurasi tetap, atau ada paket
  tabungan jam bebas dan paket campuran transmisi `Manual + Matic` dalam satu
  pembelian?
- Ketika murid batal mendadak atau tidak hadir, apakah hak sesinya hangus atau
  tetap boleh dijadwalkan ulang? (Bandingkan dengan perilaku kuota kontrak BE
  saat ini sebelum memindahkan jadwal utama mereka.)
- Apakah ketiadaan catatan DP/cicilan di dalam aplikasi menghalangi admin memakai
  menu Jadwal setiap hari?

### Bahan belajar Go dari masalah nyata

- Dua staff memesan instruktur/mobil yang sama di jam beririsan: konsistensi
  penjadwalan dan penanganan konflik konkurensi.
- Permintaan perubahan status sesi terkirim ulang saat koneksi lambat:
  idempotensi, penguncian status final (`session_status_locked`), dan keakuratan
  kuota.
- Pemisahan ketat data antar-sekolah: otorisasi membership per request dan
  pengujian akses silang (*negative authorization tests*).
- Transaksi pembuatan/pembaruan data dan jejak perubahan yang dapat ditelusuri
  owner [S14].

## 8. Urutan langkah berikutnya

1. **Kunci implementasi pintu masuk publik (`/` Landing Page + `/demo` terpisah):**
   Gunakan spesifikasi Bagian 6 dokumen ini untuk membangun halaman pengenalan di
   `/` (terisolasi di `src/landing.css`) dan membuka akses `/demo` kapan pun
   meskipun konfigurasi live aktif, tanpa mengubah perilaku `/login`,
   `/register`, dan `/dashboard/*`.
2. **Buktikan siklus penuh pada lingkungan backend terhubung:**
   Uji satu alur utuh di server target (`Daftar/Login Owner → Pengaturan Sekolah
   → Paket/Instruktur/Mobil → Murid & Enrollment → Buat Jadwal → Konfirmasi /
   Selesai / Batal / Tidak Hadir → Beranda & Riwayat Murid`), termasuk undangan
   staff, penolakan bentrok jadwal, penguncian sesi final, dan tampilan di layar
   HP admin.
3. **Siapkan prosedur cadangan data sebelum pilot berjalan:**
   Pastikan cara mengambil salinan data sekolah pilot dari database dan jalur
   komunikasi cepat (WhatsApp/email founder) bila admin menemui kendala di jam
   operasional.
4. **Jalankan satu pilot pendampingan selama dua minggu dan ukur 5 sinyal:**

| Ukuran | Cara mencatat | Sinyal keputusan |
| --- | --- | --- |
| **Adopsi kerja harian** | Proporsi sesi aktual kelompok murid pilot yang dicatat di aplikasi dibanding total latihan nyata | Apakah admin memakainya sendiri tanpa terus diingatkan? |
| **Ketepatan kuota & status** | Cocokkan sampel riwayat beberapa murid dengan catatan pelaksanaan riil dan aturan batal usaha | Selisih perhitungan kuota harus nol atau langsung terjelaskan penyebabnya. |
| **Ketertiban penutupan sesi** | Jumlah item di `Perlu ditindaklanjuti` pada hari kerja berikutnya | Jika terus menumpuk, periksa apakah hambatannya ada di alur pelaporan instruktur ke admin. |
| **Beban kerja admin** | Waktu menjawab pertanyaan sisa sesi atau menggeser jadwal sebelum vs selama pilot | Apakah menggantikan pencatatan ganda, atau justru menambah beban input? |
| **Biaya & waktu pendampingan** | Jam setup/dukungan pengembang serta kendala teknis yang muncul | Menentukan batas wajar penawaran gratis bagi kursus berikutnya. |

5. **Tambah fitur baru hanya dari hambatan pilot yang terbukti:**
   - Jika admin terhambat karena harus terus membuka buku tagihan → tambahkan
     pencatatan pembayaran manual sederhana per enrollment (DP/lunas/sisa).
   - Jika penutupan sesi selalu terlambat karena menunggu rekap chat instruktur →
     bangun role login khusus `Instruktur` untuk tampilan tugas harian di HP.
   - Jika sering terjadi salah jadwal karena mobil servis/instruktur izin →
     tambahkan blok ketidaktersediaan berdasarkan rentang tanggal/jam.

## 9. Sumber dan batas verifikasi

### Referensi riset

- **[S1] DriverBridge:** https://driverbridge.minori.co.id/
- **[S2] Studi kasus Talenta Jaya:** https://jicnusantara.com/index.php/jicn/article/view/8150
- **[S3] Drive Scout, produk & landing page:** https://drivescout.com/
- **[S4] Drive Scout, harga:** https://drivescout.com/pricing/
- **[S5] Total Drive, produk:** https://totaldrive.co.uk/
- **[S6] Total Drive, halaman sekolah mengemudi & migrasi:** https://totaldrive.co.uk/driving-school-software/
- **[S7] Total Drive, calon instruktur:** https://totaldrive.co.uk/become-driving-instructor/
- **[S8] Teachworks, driving school:** https://www.teachworks.com/driving-school-management-software
- **[S9] Teachworks, kendaraan:** https://www.teachworks.com/addons/vehicle-manager
- **[S10] Teachworks, harga:** https://www.teachworks.com/pricing
- **[S11] Zutobi, driving school:** https://zutobi.com/us/driving-schools
- **[S12] SimplyBook.me, driving school:** https://simplybook.me/en/driving-lessons-scheduling-software
- **[S13] SimplyBook.me, harga:** https://simplybook.me/en/pricing
- **[S14] Go, transaksi database:** https://go.dev/doc/database/execute-transactions
- **[S15] Bukujanji, sistem booking kelas & learning center:** https://app.bukujanji.com/id/sistem-booking/kelas
- **[S16] LPK Jeftco Jepara, skripsi penjadwalan:** https://eprints.unisnu.ac.id/id/eprint/652/
- **[S17] Satria Driving Center, FAQ:** https://www.sdc.co.id/faq/
- **[S18] Dirgantara Jaya, paket/ketentuan/alur digital per lokasi:** https://www.dirgantarajaya.com/
- **[S19] ASRI, ketentuan pendaftaran (cuplikan terindeks):** https://kursusasri.co.id/stdregchk.php?pakej=Manual+10+Jam+Automatic+2+Jam+Weekday
- **[S20] Arrahman KJ, FAQ durasi dan antar-jemput:** https://kursusmengemudiarrahmankj.com/

S1, S3, S6, dan S15 diinspeksi ulang secara penuh melalui browser pada **30
November 2026** khusus untuk membedah struktur konversi landing page, penanganan
keberatan pengguna, bukti kepercayaan, dan hubungan visual antara halaman
pemasaran dengan antarmuka produk (domain akar `bukujanji.com` mengalami timeout
pada saat pengujian, sedangkan halaman produk `app.bukujanji.com/id/sistem-booking/kelas`
termuat penuh HTTP 200). S17–S20 merujuk pada penelusuran 19 November 2026.

### Batas inspeksi repo (30 November 2026)

- Dasar penilaian kode: `src/main.tsx`, `src/auth-ui.tsx`, `src/live.tsx`,
  `src/StudentsPage.tsx`, `src/DashboardShell.tsx`, `src/SupportModal.tsx`,
  `src/LoginLayout.tsx`, `src/style.css`, `index.html`, `package.json`, dan
  `design.md`.
- Perubahan pada tahap ini terbatas pada dokumentasi riset & spesifikasi landing
  page; sesuai panduan repositori untuk perubahan dokumentasi, tidak dijalankan
  automated UI test atau build produksi, dan belum dilakukan audit terhadap
  repositori backend Go maupun verifikasi ketersediaan domain/merek dagang.
