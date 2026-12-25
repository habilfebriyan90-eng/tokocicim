# TOKO CICIM — Panduan Deploy & Setup Admin

Website order & pricelist aplikasi premium **TOKO CICIM** (React + Vite + TypeScript + Tailwind + Firebase Firestore).

## 1. Persiapan Firebase
1. Buka project di [Firebase Console](https://console.firebase.google.com/).
2. Aktifkan **Cloud Firestore**.
3. Buka **Authentication → Sign-in method → Email/Password** → klik **Enable** lalu **Save**.
4. Buat akun admin di **Authentication → Users → Add user** (isi email & password pilihanmu).
5. Salin **User UID** dari akun yang baru dibuat.
6. Buka **Firestore Database → Start collection**:
   - Collection ID: `admins`
   - Document ID: *(paste User UID tadi)*
   - Field: `email` (string) = email admin kamu
   - Field: `createdAt` (timestamp) = waktu sekarang
7. Deploy rules keamanan dari file `firestore.rules`.
8. Salin konfigurasi web app Firebase ke Environment Variables di Vercel (sesuai `.env.example`):
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET` (opsional)
   - `VITE_FIREBASE_MESSAGING_SENDER_ID` (opsional)
   - `VITE_FIREBASE_DATABASE_ID` (opsional, kosongkan jika pakai `(default)`)

## 2. Deploy ke Vercel
1. Push folder project ini ke GitHub.
2. Buka [vercel.com](https://vercel.com), klik **Add New Project**, pilih repository ini.
3. Framework Preset otomatis **Vite** (`npm run build` → `dist`).
4. Masukkan variabel `VITE_FIREBASE_*` di **Environment Variables**, lalu klik **Deploy**.

## 3. Edit Pricelist & Lagu Toko (Real-Time)
- Klik tombol **Admin** di bagian footer (atau buka `/#admin`), lalu login pakai **email & password** yang sudah dibuat di Firebase Console.
- Perubahan harga, produk baru, maupun pengaturan lagu di tab **Lagu Toko** otomatis tersimpan permanen di Firestore dan langsung tampil real-time.
