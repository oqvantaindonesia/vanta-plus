/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Roboto', 'system-ui', 'sans-serif'],
        display: ['"Barlow Condensed"', 'Roboto', 'sans-serif'],
      },
      colors: {
        // Warna merek Vanta+ — ubah di sini untuk mengganti seluruh aplikasi
        vanta: {
          DEFAULT: '#e4e4f4', // perak: tombol utama & status aktif
          bg: '#05060b',      // latar halaman
          card: '#12131b',    // kartu & input
          ink: '#07070d',     // teks di atas tombol perak
          gold: '#f5c451',    // rating & premium
          red: '#e5162d',     // lencana TOP 10
        },
        gray: {
          900: '#0b0c13',
          800: '#171822',
          700: '#262733',
          600: '#565869',
        },
      },
      aspectRatio: {
        '16/7': '16 / 7',
        '2/3': '2 / 3',
        '3/2': '3 / 2',
      },
      screens: {
        'xs': '475px',
        'mobile': { 'max': '767px' },
      },
      spacing: {
        'safe-area-bottom': 'env(safe-area-inset-bottom, 1rem)',
      },
    },
  },
  plugins: [
    require('tailwindcss-scrollbar'),
  ],
}
