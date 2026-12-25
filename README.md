# Vanta+

Streaming Movie Product by OQVANTA. Dibuat dengan React 18, Vite, Tailwind CSS, Framer Motion, Firebase, dan data TMDB.

![Vanta+](public/vanta-og.jpg)

## Menjalankan

```bash
npm install
cp .env.example .env   # lalu isi nilainya
npm run dev            # http://localhost:5173
npm run build          # hasil di folder dist/
```

## Sebelum online

1. Isi `.env`, termasuk `VITE_SITE_URL`.
2. Cari-ganti `vanta-plus.example` dengan domain Anda di `index.html`, `public/sitemap.xml`, dan `public/robots.txt`.
3. Isi project ID Firebase di `.firebaserc`.
4. Di Firebase Console > Authentication > Sign-in method, aktifkan **Email/Password**.

## Struktur

```text
src/
├── App.jsx, main.jsx, firebase.js
├── design/            # semua tampilan
│   ├── index.css      # gaya global + micro-animation
│   ├── ui/            # logo, navigasi bawah, hero detail, tab, pemutar, splash
│   └── Home/          # halaman, kartu, dan baris film
├── login/             # masuk, daftar, reset password, verifikasi email
├── pages/Home/        # data TMDB, URL, SEO (tanpa tampilan)
├── context/           # Daftar Saya
└── utils/             # riwayat tontonan
```

Warna merek ada di `tailwind.config.js` bagian `vanta`.

## Lisensi

Berdasarkan proyek berlisensi MIT. Pemberitahuan hak cipta asli ada di `LICENSE` dan harus tetap disertakan.
