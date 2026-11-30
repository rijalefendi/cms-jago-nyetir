# Outreach Leads & Excel Builder (`AturSetir`)

Folder ini menyimpan data prospek kursus mengemudi terverifikasi, template pesan cold outreach, dan skrip generator Excel (`.xlsx`) tanpa dependensi eksternal (cukup Python 3 bawaan).

> **Catatan penting:** `build_leads_xlsx.py` adalah **validator data & pembuat file Excel (`.xlsx`)**, bukan bot scraper otomatis. Pengumpulan data Google Maps dilakukan melalui riset browser (verifikasi per listing) untuk menghindari blokir anti-bot dan menjaga keakuratan data.

## Isi Folder
- `leads_data.json` — Sumber data tunggal (60 prospek terverifikasi di Bali, Makassar, Jakarta, dan Bandung + template pesan + ringkasan ICP).
- `build_leads_xlsx.py` — Skrip Python stdlib untuk memvalidasi `leads_data.json` (cek duplikat nama/URL, format link, zona waktu) dan membangun workbook multi-sheet `.xlsx`.
- `leads-atursetir.xlsx` — File Excel hasil generate (3 sheet: `Leads`, `Template Pesan`, `Ringkasan & Filter ICP`).

## Cara Rebuild Excel Setelah Mengedit Data
Jalankan dari root repo (`cms-jago-nyetir`):

```powershell
python outreach/build_leads_xlsx.py outreach/leads_data.json outreach/leads-atursetir.xlsx
```

Skrip akan otomatis memverifikasi struktur OOXML, memastikan 0 duplikat nama/link Maps, serta mencetak ringkasan jumlah lead per Tier.

## Cara Menambah Kota Baru
1. Kumpulkan data terverifikasi dari Google Maps (bisa dengan bantuan agen `/browser` di chat ini, mis. *"tambahkan 15 kursus mengemudi Surabaya ke outreach/leads_data.json lalu rebuild Excel"*).
2. Tambahkan objek baru ke array `"leads"` di `outreach/leads_data.json` dengan struktur:
   ```json
   {
     "name": "Nama Bisnis Persis di Google Maps",
     "area": "Kecamatan/Kota, Provinsi",
     "timezone": "WITA",
     "tier": "A",
     "signals": "Alasan/sinyal kecocokan ICP (jumlah review, armada, admin, dll.)",
     "rating_summary": "4.9 ★ (120)",
     "address": "Alamat singkat",
     "phone": "+62 8xx-xxxx-xxxx",
     "maps_url": "https://www.google.com/maps/place/...",
     "website": "",
     "instagram": "",
     "channel": "WhatsApp",
     "opener": "Draf pesan pembuka personal...",
     "notes": "Catatan khusus / zona waktu / multi-cabang"
   }
   ```
   - Nilai `timezone` yang diterima validator: `"WITA"` atau `"WIB"` *(perbarui pengecekan di `build_leads_xlsx.py` jika nanti menambah kota `"WIT"`).*
   - Nilai `tier`: `"A"` (prioritas utama), `"B"` (layak dicoba), atau `"C"` (cadangan).
3. Perbarui angka ringkasan di array `"summary"` bila perlu, lalu jalankan perintah rebuild di atas.

## Catatan Git & Privasi
- Jika repo ini akan dibagikan ke pihak luar atau dijadikan publik, pertimbangkan menambahkan `outreach/leads-atursetir.xlsx` (atau seluruh folder `outreach/`) ke `.gitignore` agar daftar prospek dan file binary Excel tidak ikut masuk ke riwayat Git.
