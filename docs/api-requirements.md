# API yang Dibutuhkan — Aplikasi VMS Mitra XPDC

Dokumen ini merangkum kebutuhan API berdasarkan alur dan field yang saat ini dipakai oleh aplikasi di `vms-mitra-xpdc`. Nama route yang sudah tertulis di kode dicatat sebagai **route integrasi di client**, bukan bukti bahwa endpoint server sudah tersedia. Route baru di bawah adalah usulan kontrak REST yang perlu disepakati dengan backend.

## Ringkasan temuan

- Aplikasi memakai Expo Router/React Native. Base URL di sebagian besar screen berasal dari `EXPO_PUBLIC_API_URL`; default yang tertulis di beberapa screen adalah `https://api.xpdc-logistik.com/v1`. Login dan registrasi default ke string kosong.
- Beberapa screen sudah memanggil route API, tetapi mengirim bearer token placeholder `TOKEN_AUTH_VENDOR`; login menyimpan token di `localStorage` pada web, belum ada pengelolaan sesi mobile yang menyeluruh.
- UI lain masih memakai data contoh atau state lokal: statistik/dashboard, daftar kontrak, kendaraan, driver, riwayat saldo, notifikasi, preferensi, perubahan sandi, dan hasil submit bidding. State `dealOrdersStore` hanya hidup di memori dan hilang saat aplikasi dimuat ulang.
- Bidding detail menerima data dari parameter screen; tidak ada panggilan detail tersendiri. Screen operasional First/Mid/Last Mile menampilkan daftar dan tautan Maps/WhatsApp; belum ada aksi perubahan status/pickup/POD dari mitra.

## Route yang sudah dirujuk di kode client

| Prioritas | Method dan route | Dipakai untuk | Kontrak yang diharapkan / catatan |
|---|---|---|---|
| P0 | `POST /auth/send-otp` | Meminta OTP dari halaman login. | Kode mengirim `{ email, target }`. Server harus memvalidasi akun dan mengatur pengiriman OTP. Lebih aman jika `target` berupa ID tujuan terverifikasi dari server, bukan alamat bebas. Tambahkan batas percobaan dan kirim ulang. |
| P0 | `POST /auth/verify-otp` | Verifikasi OTP. | Kode mengirim `{ email, otp }` dan membaca `data.token`. Respons sebaiknya juga memuat `refresh_token` (bila digunakan), masa berlaku, dan objek user/vendor beserta role/akses. |
| P0 | `POST /vendor/register` | Pengajuan mitra. | Multipart form: `company_name`, `address`, `location`, `phone`, `email`, opsional `referral_code`, file `nib_document`, dan `npwp_document`. Respons perlu ID pengajuan dan status verifikasi. |
| P1 | `GET /vendor/legal-documents` | Dokumen legalitas dan rekening yang ditampilkan di beranda. | Kode membaca `nib_number`, `nib_status`, `npwp_number`, `npwp_status`, `bank_name`, `bank_account`, `bank_status`. Rekening sebaiknya dikirim tersamar kecuali diperlukan. |
| P1 | `GET /vendor/bidding/ftl` | Daftar lelang FTL. | Kode mengharapkan `{ success, data: BiddingItem[] }`; item berisi ID/kode, kategori, asal/tujuan, muatan, bobot/volume, armada, harga acuan, tenggat, status, alamat pickup/dropoff, dan jarak. |
| P1 | `POST /vendor/bidding/submit` | Mengirim harga penawaran dan pilihan driver. | Kode mengirim `code`, `category`, `route`, `origin`, `destination`, `pickupPoint`, `dropoffPoint`, `cargo`, `truck`, `bidPrice`, `driverId`, `driverName`, `driverNopol`, `driverPhone`, `note`. Server perlu memvalidasi bidding masih terbuka dan driver milik vendor. Gunakan ID bidding sebagai sumber data otoritatif; label rute/nama driver dari client jangan dipercaya untuk penentuan harga/akses. |
| P1 | `GET /vendor/orders/first-mile` | Daftar order First Mile. | Item perlu data order/tracking, status, layanan, zona/armada, driver/nopol, dan daftar pickup berisi resi, pelanggan, alamat, telepon, ringkasan barang, catatan, serta status pickup. |
| P1 | `GET /vendor/orders/mid-mile` | Daftar order Mid Mile. | Item perlu nomor order, rute dan alamat asal/tujuan, status, layanan, tol, truk, driver/nopol, dan SLA/estimasi. |
| P1 | `GET /vendor/orders/last-mile` | Daftar order Last Mile. | Item perlu data order/tracking, status, layanan, zona/armada, driver/nopol, dan daftar delivery berisi resi, penerima, alamat, telepon, ringkasan barang, catatan, serta status terkirim. |

Saat ini tiga route order dan daftar bidding memakai `Authorization: Bearer TOKEN_AUTH_VENDOR`. Integrasi produksi perlu menggantinya dengan token sesi hasil login, serta menampilkan state kosong/error dengan jelas alih-alih mengandalkan data contoh.

## Endpoint yang masih dibutuhkan oleh fitur UI

| Prioritas | Method dan route usulan | Fitur dan kebutuhan data |
|---|---|---|
| P0 | `GET /auth/me` | Memulihkan sesi dan mendapatkan identitas user, `vendor_id`, role/level, nama perusahaan, serta permission setelah aplikasi dibuka ulang. Bisa digabung ke respons `verify-otp` bila sesi langsung dipersistenkan. |
| P0 | `POST /auth/logout` | Mencabut refresh/session token di server. Client juga perlu menghapus token lokal. |
| P1 | `GET /vendor/dashboard` | Mengisi kartu Order Aktif, Kontrak FTL, Saldo Aktif, dan jumlah transporter; performa/rating dan on-time delivery (termasuk data grafik 7 hari); aktivitas terbaru; jumlah notifikasi belum dibaca. UI sekarang memakai angka dan aktivitas statis. Terima parameter periode, misalnya `?period=7d`. |
| P1 | `GET /vendor/profile` | Profil perusahaan dan PIC: nama perusahaan, nama/label PIC, alamat, NPWP, email, telepon, serta dokumen legalitas. |
| P1 | `PATCH /vendor/profile` | Menyimpan perubahan profil dari modal edit. Validasi format kontak dan aturan perubahan field identitas dilakukan di server. |
| P1 | `GET /vendor/contracts` | Daftar kontrak dengan nomor/judul, partner, jenis layanan, tipe armada, area rute, masa berlaku, status, catatan, dan URL dokumen PDF. Filter/search dapat memakai query params atau dilakukan client jika jumlah data kecil. |
| P1 | `GET /vendor/vehicles` | Daftar armada vendor: tipe truk, nopol, nomor KIR/STNK, odometer, jumlah unit, status, foto dan tautan dokumen KIR/STNK. |
| P1 | `POST /vendor/vehicles` | Menambahkan kendaraan dengan field yang sama. |
| P1 | `PATCH /vendor/vehicles/{vehicleId}` | Mengubah data/status kendaraan milik vendor. |
| P1 | `DELETE /vendor/vehicles/{vehicleId}` | Menghapus/nonaktifkan kendaraan. Server sebaiknya memakai soft delete jika sudah terkait order. |
| P1 | `GET /vendor/drivers` | Daftar driver: nama, tipe lintas/intercity, NIK, telepon, area/rute, status, nomor/tipe/masa berlaku SIM, kontak darurat, dan dokumen KTP/SIM/selfie. |
| P1 | `POST /vendor/drivers` | Menambah driver dan mengaitkan dokumen yang sudah diunggah. |
| P1 | `PATCH /vendor/drivers/{driverId}` | Mengubah data atau status driver milik vendor. |
| P1 | `DELETE /vendor/drivers/{driverId}` | Menghapus/nonaktifkan driver. Validasi agar driver yang sedang bertugas tidak langsung dihapus. |
| P1 | `GET /vendor/wallet` | Saldo tersedia, saldo dalam proses pencairan, total dicairkan bulan ini, rekening payout, dan ringkasan transaksi. |
| P1 | `GET /vendor/wallet/transactions` | Riwayat mutasi dengan referensi, tanggal, nominal, tipe masuk/keluar, dan status; perlu pagination/filter tanggal. |
| P1 | `POST /vendor/wallet/withdrawals` | Mengajukan pencairan. Payload minimal `{ amount, bank_account_id }`; server memeriksa saldo, rekening, batas pencairan, dan idempotensi. Respons berisi ID pengajuan/status. UI saat ini meminta pencairan seluruh saldo contoh dan belum mengirim request. |
| P2 | `GET /vendor/notifications` | Mengisi daftar notifikasi dan badge belum dibaca. Dukung pagination dan filter `unread`. Konten contoh sekarang hard-coded. |
| P2 | `PATCH /vendor/notifications/{notificationId}` atau `POST /vendor/notifications/read` | Menandai satu/semua notifikasi telah dibaca ketika pengguna membuka notifikasi. |
| P2 | `GET /vendor/notification-preferences` | Mengambil preferensi notifikasi FTL/lelang, order reguler/status, saldo/wallet, dan nada notifikasi bila nada disinkronkan lintas perangkat. |
| P2 | `PUT /vendor/notification-preferences` | Menyimpan switch preferensi. Untuk push notification, tambahkan registrasi token perangkat (`POST /vendor/devices`) dan penghapusan token saat logout (`DELETE /vendor/devices/{deviceId}`) bila push lintas perangkat akan dipakai. |
| P1 | `POST /auth/change-password` | Mengubah kata sandi dari halaman Keamanan. Payload `{ current_password, new_password }`; autentikasi dan aturan kekuatan password wajib divalidasi server. UI sekarang hanya menampilkan sukses lokal. |
| P2 | `POST /vendor/files` atau alur signed upload | Upload foto kendaraan, KIR/STNK PDF, KTP/SIM/selfie driver, dan dokumen legalitas. Respons perlu `file_id`, URL akses aman, nama, MIME type, ukuran, pemilik/entitas, serta status scan/verifikasi. URL lokal `file://`/`content://` dari image picker tidak dapat disimpan sebagai URL yang bisa dibaca server. |
| P2 | `GET /vendor/users/menus` | Hanya bila screen Menu User diaktifkan untuk mitra. Screen saat ini memakai `setTimeout` dan dua menu statis; tidak ditampilkan di konfigurasi tab mitra saat ini. |

### Hubungan bidding dengan order operasional

Setelah `POST /vendor/bidding/submit`, aplikasi saat ini menambahkan hasil penawaran ke `dealOrdersStore` lokal lalu menampilkan seolah order sudah ditugaskan ke driver. Data tersebut hanya tersimpan di memori perangkat. API submit sebaiknya mengembalikan `offer_id`, status penawaran, dan—hanya setelah disetujui/dimenangkan—`order_id`/nomor order serta assignment driver. Endpoint daftar order First/Mid/Last Mile harus menjadi sumber kebenaran agar hasil bidding muncul konsisten setelah aplikasi dibuka ulang. Jika keputusan menang dibuat belakangan, sediakan endpoint status penawaran seperti `GET /vendor/bidding/{biddingId}` atau masukkan status penawaran di daftar bidding.

### Upload dokumen dan foto

Registrasi sudah mengirim NIB dan NPWP sebagai multipart. Form profil/armada/driver menyimpan pilihan file/foto di state, tetapi belum mengirimkannya. Backend perlu menyepakati salah satu pola berikut:

1. Endpoint multipart yang menerima file dan konteks, misalnya `owner_type`, `owner_id`, `document_type`; atau
2. Alur signed upload: minta URL unggah, unggah langsung ke object storage, lalu konfirmasi `file_id` ke API.

Akses file harus dibatasi ke vendor berwenang; gunakan URL signed yang kedaluwarsa untuk dokumen identitas dan legalitas.

## Kontrak respons yang disarankan

Samakan respons agar seluruh screen bisa menangani sukses dan error secara konsisten:

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": { "page": 1, "per_page": 20, "total": 0 }
}
```

Untuk error, gunakan status HTTP yang sesuai dan format konsisten, misalnya `{ "success": false, "message": "Validasi gagal", "errors": { "email": ["Email sudah terdaftar"] } }`. Endpoint daftar mendukung pagination; filter status/kategori/periode boleh memakai query params. Semua data mitra harus dibatasi ke `vendor_id` dari token, bukan `vendor_id` yang dikirim client.

Contoh bentuk minimum item bidding yang cocok dengan field screen:

```json
{
  "id": "bid-123",
  "code": "BD-101",
  "category": "Mid Mile",
  "origin": "Jakarta",
  "destination": "Surabaya",
  "pickup_address": "Pool Cakung, Jakarta Timur",
  "dropoff_address": "Gudang Waru, Surabaya",
  "cargo": "Elektronik (5 Ton / 24 m3)",
  "truck_required": "Fuso Bak",
  "target_price": 4500000,
  "deadline_at": "2026-12-31T08:00:00Z",
  "status": "open",
  "distance_km": 785
}
```

Contoh request penawaran yang lebih aman/otoritatif:

```json
{
  "bid_price": 4300000,
  "driver_id": "driver-456",
  "note": "Siap berangkat sesuai jadwal"
}
```

## Urutan implementasi backend yang disarankan

1. **Fondasi sesi:** OTP request/verify, role/vendor di respons login, pemulihan sesi (`/auth/me`), logout, dan otorisasi per vendor.
2. **Alur utama mitra:** daftar bidding, submit penawaran, daftar order First/Mid/Last Mile, serta keputusan/status bidding yang terhubung dengan order server.
3. **Data profil dan operasional:** profil/legalitas, kontrak, armada, driver, dan upload dokumen.
4. **Keuangan:** saldo, mutasi, rekening payout, dan pengajuan pencairan.
5. **Dashboard dan notifikasi:** metrik, aktivitas, preferensi, dan push notification bila dibutuhkan.

## File sumber yang ditinjau

- `src/app/(auth)/login.tsx`, `src/app/(auth)/register.tsx`
- `src/app/(vendor-tabs)/index.tsx`, `orders.tsx`, `bidding-ftl.tsx`, `profil.tsx`, `user.tsx`
- `src/app/first-mile.tsx`, `mid-mile.tsx`, `last-mile.tsx`
- `src/app/bidding-detail.tsx`, `src/app/bidding-submit.tsx`, `src/app/rincian-saldo.tsx`
- `src/store/dealOrdersStore.ts`, `src/app/(vendor-tabs)/_layout.tsx`
