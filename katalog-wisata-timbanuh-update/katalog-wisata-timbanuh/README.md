# Katalog Wisata Timbanuh
Website katalog wisata statis (HTML/CSS/JavaScript) dengan Supabase database, login admin, upload foto, pencarian, kategori, detail destinasi, Google Maps dan WhatsApp.

## 1. Jalankan lokal
1. Ekstrak ZIP.
2. Buka folder project di Visual Studio Code.
3. Install extension **Live Server** (Ritwick Dey).
4. Klik kanan `index.html` > **Open with Live Server**. Gunakan URL Live Server (misalnya `http://127.0.0.1:5500`). Jangan buka HTML dengan file://.

## 2. Setup Supabase
1. Buat project di https://supabase.com/ (akun dan project sendiri).
2. Dashboard > SQL Editor > New query. Salin semua `supabase/schema.sql`, lalu Run.
3. Dashboard > Project Settings > API. Salin Project URL dan anon/public key (atau publishable key; jangan gunakan service-role/secret key di frontend).
4. Buka `assets/js/config.js`, ganti `YOUR_SUPABASE_URL` dan `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`.
5. Dashboard > Authentication > Users. Buat user admin (Add user). **Jangan aktifkan signup publik.**
6. Untuk penggunaan produksi, batasi policy database/storage kepada admin melalui role/claims khusus; policy starter ini mengizinkan semua user yang sudah authenticated melakukan perubahan, jadi jangan membuat akun pengguna biasa. Jangan menganggap login email saja sebagai penetapan peran admin.
7. Reload Live Server.

## 3. Menambahkan wisata
Login di halaman `admin.html`, isi formulir, unggah gambar, lalu Simpan. Untuk foto, file maksimum 5MB. Katalog dapat dicari dan difilter. Detail menampilkan peta berdasarkan koordinat bila diisi, atau pencarian alamat Google Maps jika tidak ada koordinat. WhatsApp menggunakan format nomor internasional (contoh awalan 62 tanpa +).

## 4. Halaman
- `index.html`: beranda dan destinasi unggulan (set featured dari Supabase Table Editor)
- `katalog.html`: katalog, pencarian, filter
- `detail.html?id=...`: detail destinasi
- `tentang.html`: informasi katalog
- `admin.html`: dashboard login, CRUD, foto

## Troubleshooting
- Pesan belum dikonfigurasi: periksa URL/key di `assets/js/config.js`.
- Login tidak berhasil: buat user di Authentication > Users; jangan gunakan sign-up publik.
- Upload gagal: pastikan SQL storage policies/bucket sudah dijalankan dan login.
- Data tidak tampil: periksa tabel `destinations` di Table Editor, policy SELECT, dan Console browser.
- URL Google Maps: jika koordinat tersedia, map menggunakan latitude/longitude; jika kosong, memakai pencarian alamat.


## Multi-halaman dan background sendiri
Project sekarang memiliki halaman: Beranda, Destinasi/Katalog, Air Terjun, Kolam, Villa, Wisata Alam, Galeri, Tentang, Detail, dan Admin.

### Mengganti gambar background
Ganti gambar JPG dengan file Anda sendiri di `assets/images/`, menggunakan nama file yang sama:
- background-home.jpg
- background-katalog.jpg
- background-air-terjun.jpg
- background-kolam.jpg
- background-villa.jpg
- background-alam.jpg
- background-galeri.jpg
- background-tentang.jpg
- background-admin.jpg

Gambar banner/hero akan otomatis memakai gambar tersebut. Anda juga dapat mengubah URL CSS pada bagian `BACKGROUND CUSTOMIZATION` di `assets/css/style.css`.

### Menu halaman kategori
Halaman kategori menggunakan data Supabase yang sama, hanya menampilkan kategori terpilih. Galeri menampilkan foto dari destinasi yang sudah tersimpan.


## Pembaruan navigasi, foto, dan detail destinasi

- Navigasi publik sekarang berisi Destinasi Wisata (submenu Camp Area dan Air Terjun), Galeri, dan Kontak.
- Halaman detail menampilkan foto destinasi, galeri foto tambahan, deskripsi, fasilitas, harga, jam operasional, lokasi, dan tautan Google Maps.
- Untuk mengunggah beberapa foto, admin dapat memilih beberapa file gambar pada form destinasi (maksimal 5 MB per foto).
- Kolom `gallery_urls` ditambahkan dengan migrasi aman (`ADD COLUMN IF NOT EXISTS`) pada `supabase/schema.sql`.

Jika database Supabase lama sudah berjalan, buka SQL Editor dan jalankan baris berikut satu kali:

```sql
alter table public.destinations
add column if not exists gallery_urls jsonb not null default '[]'::jsonb;
```

Setelah itu, file website dapat diperbarui di repository GitHub yang sama. Jangan mengganti `assets/js/config.js` karena file tersebut berisi konfigurasi koneksi Supabase milik project Anda.


### Lokasi Google Maps dengan link
Pada dashboard admin, tempel link Google Maps di kolom **Link Google Maps**. Cara mendapatkannya: buka Google Maps, pilih lokasi destinasi, tekan **Bagikan**, lalu **Salin link**. Jalankan ulang `supabase/schema.sql` pada SQL Editor agar kolom `maps_url` tersedia. Kolom latitude/longitude tidak lagi digunakan oleh aplikasi; kolom lama di database yang sudah ada boleh tetap tersimpan.


## Foto fasilitas per destinasi
Setiap destinasi punya bagian **Foto fasilitas** (misalnya toilet, musala, gazebo) dengan nama untuk tiap foto. Di dashboard admin, buka **Edit** pada destinasi, lalu gunakan kotak **Foto fasilitas** untuk menambah, memberi nama, atau menghapus foto. Halaman detail menampilkan bagian "Foto Fasilitas" hanya jika ada fotonya.

Jalankan SQL berikut satu kali di Supabase SQL Editor (atau jalankan ulang `supabase/schema.sql`):

```sql
alter table public.destinations
add column if not exists facility_photos jsonb not null default '[]'::jsonb;
```
