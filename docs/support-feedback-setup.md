# Panduan Setup & Integrasi Menu Bantuan (`hello@atursetir.com`)

Dokumen ini merangkum keputusan teknis antara **SMTP Hostinger** vs **Transactional Email (Resend)**, langkah konfigurasi untuk `hello@atursetir.com`, kontrak integrasi **Backend (`be-jago-nyetir`)**, serta wiring **Frontend (`cms-jago-nyetir`)** untuk menu **Bantuan & Masukan**.

---

## 1. Kenapa Biasanya Disarankan Resend? Apakah Wajib Sekarang?

**Singkatnya: tidak wajib untuk tahap v1 menu bantuan.** Jika volume pesan masih kecil (<50 pesan/hari) dan tujuannya hanya masuk ke inbox Anda sendiri (`hello@atursetir.com`), **SMTP Hostinger sudah cukup untuk mulai**.

Alasan layanan transactional email (seperti Resend, Brevo, atau Postmark) tetap sering disarankan untuk aplikasi produksi:

| Aspek | SMTP Hostinger (`hello@atursetir.com`) | Transactional Email (Resend / Brevo) |
| --- | --- | --- |
| **Tujuan desain** | Mailbox komunikasi manusia | Pengiriman otomatis dari aplikasi (API/SMTP) |
| **Risiko blokir akun** | Jika terjadi bug/spam, seluruh mailbox `hello@atursetir.com` bisa dibatasi/suspend | Terisolasi via subdomain (mis. `mail.atursetir.com`), inbox utama tetap aman |
| **Koneksi di server cloud** | Port SMTP outbound (`465`/`587`) diblokir oleh sebagian PaaS/cloud gratis | Memakai HTTPS API (`443`), hampir tidak pernah diblokir |
| **Monitoring & log** | Minim (sulit cek status bounce/delay dari kode) | Ada dashboard delivery log, bounce, dan status per pesan |
| **Biaya tambahan** | Gratis (sudah termasuk paket Hostinger) | Ada free tier (Resend/Brevo), berbayar jika volume besar |

### Rekomendasi Praktis untuk AturSetir
1. **Sekarang (v1 — khusus form Bantuan & Masukan ke inbox sendiri):** Boleh langsung pakai **SMTP Hostinger** (`smtp.hostinger.com`) **dengan syarat** pesan selalu disimpan ke PostgreSQL dulu dan ada rate limit ketat di backend Go.
2. **Nanti (atau jika hosting backend memblokir port SMTP / sudah kirim email ke user seperti OTP, undangan staf, notifikasi jadwal):** Pisahkan pengiriman otomatis ke **Resend** memakai subdomain (mis. `auth.atursetir.com` / `mail.atursetir.com` — selaras dengan `docs/email-auth-resend.md`) agar reputasi `hello@atursetir.com` tidak terganggu.
3. **Kunci arsitektur di Go:** Bungkus pengiriman email di balik 1 interface `Mailer` di backend. Saat suatu hari pindah dari SMTP Hostinger ke Resend API, cukup ganti konfigurasi env tanpa mengubah handler atau frontend.

---

## 2. Langkah Setup di Hostinger (`hello@atursetir.com`)

1. **Verifikasi mailbox aktif**
   - Masuk ke webmail Hostinger untuk `hello@atursetir.com`.
   - Uji kirim email ke Gmail pribadi Anda, lalu balas kembali ke `hello@atursetir.com` untuk memastikan **MX record** sudah aktif dan berjalan dua arah.
2. **Periksa DNS di Hostinger hPanel (DNS Zone `atursetir.com`)**
   - Pastikan **SPF** Hostinger aktif (biasanya otomatis terpasang saat membuat email Hostinger).
   - Pastikan **DKIM** aktif di menu pengelolaan Email Hostinger.
   - Tambahkan **DMARC** bertahap (mis. `v=DMARC1; p=none; rua=mailto:hello@atursetir.com`) jika belum ada.
   - *Catatan:* Jangan menghapus record MX atau SPF Hostinger jika nanti menambahkan Resend; daftarkan Resend pada **subdomain** terpisah (mis. `mail.atursetir.com` atau `auth.atursetir.com`).
3. **Catat kredensial SMTP Hostinger**
   - Cek di Hostinger hPanel → **Emails** → **Email Accounts** → **Connect Apps & Devices**:
     - SMTP Host: `smtp.hostinger.com`
     - Port: `465` (SSL/TLS) — atau `587` (STARTTLS) sesuai pengaturan Hostinger
     - Username: `hello@atursetir.com`
     - Password: password mailbox `hello@atursetir.com`
   - **Keamanan:** Simpan kredensial **hanya** di environment variable backend (`be-jago-nyetir`), **jangan pernah** menaruhnya di frontend (`VITE_*`) atau commit ke Git.
4. **Cek konektivitas SMTP dari server backend**
   - Pastikan server tempat `be-jago-nyetir` berjalan mengizinkan koneksi keluar ke `smtp.hostinger.com:465` (atau `587`). Jika penyedia hosting backend memblokir port SMTP outbound, langsung gunakan transport **Resend HTTPS API** pada langkah 3.

---

## 3. Integrasi Backend (`be-jago-nyetir` — Go + PostgreSQL)

### Alur Kerja End-to-End

```mermaid
sequenceDiagram
    participant U as User (Owner / Staff)
    participant FE as cms-jago-nyetir (SupportModal)
    participant BE as be-jago-nyetir (Go API)
    participant DB as PostgreSQL
    participant Mail as Hostinger SMTP / Resend

    U->>FE: Isi kategori, subjek, pesan -> Kirim
    FE->>BE: POST /api/v1/support-feedback (Bearer Supabase JWT)
    BE->>BE: Verifikasi JWT, ambil user/school/role dari DB, cek rate limit
    BE->>DB: INSERT support_messages (email_status = 'pending')
    BE->>Mail: Kirim email ke hello@atursetir.com (Reply-To: user_email)
    alt Email berhasil dikirim
        BE->>DB: UPDATE email_status = 'sent'
    else Email gagal / timeout
        BE->>DB: UPDATE email_status = 'failed', email_error = ...
    end
    BE-->>FE: 201 Created { id, status }
    FE-->>U: Tampilkan konfirmasi masukan diterima
```

> **Prinsip penting:** Simpan pesan ke database **terlebih dahulu** sebelum mengirim email. Jika SMTP Hostinger sedang lambat/error, data keluhan user tetap tercatat aman di DB dan tidak hilang.

### A. Skema Tabel Referensi (`support_messages`)
Kelola migrasi melalui repositori `be-jago-nyetir`:

```sql
CREATE TABLE support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  user_email text NOT NULL,
  school_id uuid NULL,
  school_name text NULL,
  member_role text NULL, -- 'owner' | 'staff' | NULL (jika belum punya sekolah)
  category text NOT NULL CHECK (category IN ('bug', 'feature', 'question', 'other')),
  subject text NOT NULL CHECK (char_length(trim(subject)) BETWEEN 4 AND 120),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 10 AND 1000),
  page text NULL,
  email_status text NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sent', 'failed')),
  email_error text NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_support_messages_user_created
  ON support_messages (user_id, created_at DESC);
```

### B. Kontrak Endpoint: `POST /api/v1/support-feedback`

- **Autentikasi & Otorisasi:**
  - Wajib header `Authorization: Bearer <supabase_access_token>`.
  - **Jangan** terapkan middleware `school_setup_required` pada endpoint ini. User yang belum selesai mengisi `Pengaturan Sekolah` (`locked`) atau `staff` tetap harus bisa mengirim laporan kendala.
  - Identitas `user_id`, `user_email`, `school_id`, `school_name`, dan `member_role` **wajib diambil dari JWT + database server**, bukan dipercaya dari body request browser.
- **Rate Limit:**
  - Batasi mis. **5 kiriman per jam per `user_id`** (bisa dicek langsung lewat query `COUNT(*)` pada `idx_support_messages_user_created` dalam 1 jam terakhir, atau rate limiter in-memory/Redis).
  - Jika melebihi batas, balas `HTTP 429` dengan body `{ "code": "rate_limit_exceeded", "message": "Terlalu banyak kiriman. Coba lagi beberapa saat lagi." }`.

**Request Body (JSON):**
```json
{
  "category": "bug",
  "subject": "Tidak bisa ubah jam sesi di halaman Jadwal",
  "message": "Saat ubah jam mulai dari 09:00 ke 10:00 tombol simpan terus memuat.",
  "page": "Jadwal"
}
```

**Validasi Server:**
- `category`: wajib salah satu dari `bug`, `feature`, `question`, `other`.
- `subject`: `trim`, panjang `4..120` karakter, hapus karakter `\r`/`\n` (cegah SMTP header injection).
- `message`: `trim`, panjang `10..1000` karakter.
- `page`: opsional, maksimal `60` karakter.

**Response Sukses (`201 Created`):**
```json
{
  "id": "b6d9f0c4-5b6a-4f1b-9a2e-123456789abc",
  "status": "received"
}
```

**Response Error:**
- `400 Bad Request` — validasi field tidak valid.
- `401 Unauthorized` — token hilang/kedaluwarsa.
- `429 Too Many Requests` — melebihi batas kiriman per jam.
- `500 Internal Server Error` — gagal menyimpan ke database.

*(Catatan: Jika `INSERT` ke DB sukses tetapi pengiriman email gagal, Anda bisa tetap membalas `201` dengan `email_status = 'failed'` di DB agar user tidak mengirim berulang-ulang, sambil memantau log/alert server—atau jalankan retry ringan.)*

### C. Format Header & Isi Email yang Dikirim Backend

- **`From:`** `AturSetir Support <hello@atursetir.com>` *(WAJIB alamat domain sendiri, bukan email user!)*
- **`To:`** `hello@atursetir.com`
- **`Reply-To:`** `<user_email>` *(email akun yang sedang login, sehingga klik Reply di webmail/Gmail langsung membalas ke user)*
- **`Subject:`** `[AturSetir - <Kategori>] <Subjek>`
- **Body (plain text, aman dari injeksi HTML):**
  ```text
  Masukan baru dari aplikasi AturSetir

  ID Laporan : <id>
  Waktu      : <timestamp WITA>
  Kategori   : <category>
  Subjek     : <subject>

  Pesan:
  <message>

  --- Konteks Akun ---
  Sekolah    : <school_name atau "Belum ada sekolah"> (<school_id>)
  Akun       : <user_email> (<member_role>)
  Halaman    : <page>
  ```

### D. Environment Variables di Backend (`be-jago-nyetir`)

Siapkan 1 interface `SupportMailer` di Go dengan dua implementasi (`smtp` dan `resend`), dipilih lewat env:

```env
# Pilihan transport: "smtp" (Hostinger) atau "resend"
SUPPORT_EMAIL_TRANSPORT=smtp

# Alamat pengirim & penerima
SUPPORT_FROM_EMAIL=hello@atursetir.com
SUPPORT_FROM_NAME=AturSetir
SUPPORT_INBOX_EMAIL=hello@atursetir.com

# Jika SUPPORT_EMAIL_TRANSPORT=smtp (Hostinger)
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=hello@atursetir.com
SMTP_PASS=<password-mailbox-hostinger>

# Jika nanti pindah ke SUPPORT_EMAIL_TRANSPORT=resend
RESEND_API_KEY=<api-key-resend>
```

---

## 4. Integrasi Frontend (`cms-jago-nyetir`)

Saat endpoint backend sudah siap, perubahan di frontend cukup terfokus di 3 file:

1. **Konfigurasi alamat email publik (`.env` / `.env.example`)**
   - Tambahkan `VITE_SUPPORT_EMAIL=hello@atursetir.com` (menggantikan placeholder `support@atursetir.id` di `src/SupportModal.tsx`).
2. **`src/SupportModal.tsx`**
   - Tambahkan prop opsional `onSubmit?: (payload: { category: Category; subject: string; message: string; page: string }) => Promise<void>`.
   - **Mode Live (`!demo && onSubmit`):**
     - Hapus banner *"Pratinjau UI · Email"*.
     - Saat submit: set `busy = true`, panggil `await onSubmit(...)`.
     - Jika sukses: tampilkan konfirmasi *"Masukan Anda telah dikirim ke tim AturSetir. Jika perlu tindak lanjut, kami akan membalas ke email akun Anda."*
     - Jika gagal (network / `429` / `500`): tampilkan error di area `form-feedback` dekat tombol Kirim sambil mempertahankan input user (jangan reset form).
   - **Mode Demo (`demo`):**
     - Pertahankan simulasi lokal (jangan pernah memanggil API live) dan beri keterangan jelas bahwa pengiriman pada mode demo hanya simulasi.
3. **`src/DashboardShell.tsx` & `src/auth-ui.tsx`**
   - Teruskan prop `onSubmitSupport` dari `SchoolWorkspace` (dan `AccessPage` untuk kondisi `locked`/`staff`) ke `DashboardShell` → `SupportModal`.
   - Implementasi di `SchoolWorkspace`:
     ```ts
     const submitSupport = useCallback(
       (payload: { category: string; subject: string; message: string; page: string }) =>
         api('/support-feedback', 'POST', payload),
       [api],
     );
     ```

---

## 5. Checklist Urutan Eksekusi & Verifikasi

### Urutan Kerja Disarankan
1. [ ] Pastikan `hello@atursetir.com` bisa kirim/terima manual dan DNS SPF/DKIM di Hostinger berstatus aktif.
2. [ ] Buat tabel `support_messages` dan endpoint `POST /api/v1/support-feedback` di `be-jago-nyetir` (pakai SMTP Hostinger + simpan DB + rate limit).
3. [ ] Uji endpoint lewat `curl`/Postman dengan JWT Supabase dan cek email masuk ke inbox `hello@atursetir.com` (bukan folder spam) serta pastikan tombol **Reply** mengarah ke email user.
4. [ ] Sambungkan `onSubmitSupport` di frontend (`auth-ui.tsx`, `DashboardShell.tsx`, `SupportModal.tsx`) dan perbarui alamat email ke `hello@atursetir.com`.
5. [ ] Uji 4 skenario di browser/HP:
   - Kirim dari akun `owner` (setup selesai).
   - Kirim dari akun `owner` yang masih `locked` (belum selesai `Pengaturan Sekolah`).
   - Kirim dari akun `staff`.
   - Uji rate limit (`429`) dan kondisi jaringan putus (pastikan teks yang sudah diketik tidak hilang).
   - Pastikan mode `demo` tetap simulasi lokal dan tidak memanggil `/api/v1/support-feedback`.
