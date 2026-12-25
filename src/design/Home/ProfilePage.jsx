import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { FaCrown } from 'react-icons/fa';
import {
  BiSolidUserRectangle, BiSolidBookmark, BiSolidTime, BiSolidCog, BiSolidHelpCircle, BiSolidInfoCircle,
  BiChevronRight, BiLogOut,
} from 'react-icons/bi';
import { auth } from '../../firebase';
import SEO from '../../pages/Home/SEO';
import { LogoMark, LogoWord } from '../ui/Logo';
import { useReduceMotionPref } from '../ui/motionPref';

const Switch = ({ on, onChange, label }) => (
  <button
    role="switch"
    aria-checked={on}
    aria-label={label}
    onClick={() => onChange(!on)}
    className={`relative w-[52px] h-8 shrink-0 rounded-full transition-colors duration-200 ${on ? 'bg-vanta' : 'bg-white/15'}`}
  >
    <span className={`absolute top-1 left-1 w-6 h-6 rounded-full transition-transform duration-200 ${on ? 'translate-x-5 bg-vanta-ink' : 'bg-white'}`} />
  </button>
);
Switch.propTypes = { on: PropTypes.bool, onChange: PropTypes.func, label: PropTypes.string };

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => auth.currentUser);
  const [, refresh] = useState(0);
  const [open, setOpen] = useState(null);
  const [reduce, setReduce] = useReduceMotionPref();

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Nama baru tersimpan sesaat setelah daftar — segarkan tampilannya
  useEffect(() => {
    const onUpdate = () => refresh(n => n + 1);
    window.addEventListener('vanta-user-updated', onUpdate);
    return () => window.removeEventListener('vanta-user-updated', onUpdate);
  }, []);

  const askLogin = () => window.dispatchEvent(new Event('openAuthModal'));
  const name = user ? (user.displayName || user.email?.split('@')[0]) : 'Tamu';

  const items = [
    { id: 'profile', icon: BiSolidUserRectangle, label: 'Profil Saya', body: user ? (
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-gray-400">Nama</dt><dd className="text-white break-words">{name}</dd>
        <dt className="text-gray-400">Email</dt><dd className="text-white break-all">{user.email}</dd>
      </dl>
    ) : <p>Masuk dulu untuk melihat profilmu.</p> },
    { id: 'list', icon: BiSolidBookmark, label: 'Daftar Saya', to: '/watchlist' },
    { id: 'history', icon: BiSolidTime, label: 'Riwayat Tontonan', to: '/history' },
    { id: 'settings', icon: BiSolidCog, label: 'Pengaturan', body: (
      <div className="flex items-center justify-between gap-4">
        <p><span className="text-white">Kurangi animasi</span><br />Matikan gerakan di seluruh aplikasi.</p>
        <Switch on={reduce} onChange={setReduce} label="Kurangi animasi" />
      </div>
    ) },
    { id: 'help', icon: BiSolidHelpCircle, label: 'Bantuan & Dukungan', body: (
      <ul className="space-y-2 list-disc pl-5">
        <li>Video tidak jalan? Pilih server lain di bawah pemutar.</li>
        <li>Lupa password? Buka halaman masuk lalu pilih “Lupa password?”. Tautannya dikirim ke emailmu, jadi emailnya harus aktif.</li>
      </ul>
    ) },
    { id: 'about', icon: BiSolidInfoCircle, label: 'Tentang Vanta+', body: (
      <div>
        <LogoWord className="w-24 mb-3" />
        <p>Streaming Movie Product by OQVANTA. Data film dan serial dari TMDB; aplikasi ini tidak didukung atau disertifikasi oleh TMDB.</p>
      </div>
    ) },
  ];

  return (
    <div className="min-h-screen bg-vanta-bg text-white px-5 pt-[calc(env(safe-area-inset-top)+2.5rem)] md:pt-16 pb-12">
      <SEO title="Profil" />
      <div className="max-w-md mx-auto">
        <div className="v-rise flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-vanta-card border border-white/15 flex items-center justify-center overflow-hidden">
            {user?.photoURL
              ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              : <LogoMark className="w-12" />}
          </div>
          <h1 className="mt-4 text-2xl font-bold break-words max-w-full">{name}</h1>
          <p className="mt-1 text-sm text-gray-300">{user ? 'Anggota Vanta+' : 'Masuk untuk menyimpan tontonanmu'}</p>
          {!user && (
            <button onClick={askLogin} className="v-press mt-5 h-[52px] px-10 rounded-2xl bg-vanta hover:bg-white text-vanta-ink font-bold">
              Masuk atau Daftar
            </button>
          )}
        </div>

        <div style={{ '--i': 1 }} className="v-rise mt-7 flex items-center gap-4 rounded-2xl border border-vanta-gold/25 bg-gradient-to-r from-vanta-gold/15 to-vanta-gold/[0.04] px-4 py-4">
          <FaCrown className="text-3xl text-vanta-gold shrink-0" />
          <div className="flex-1">
            <p className="font-bold">Premium</p>
            <p className="text-sm text-gray-300">Akses semua fitur premium</p>
          </div>
          <span className="text-xs font-medium text-vanta-gold">Segera hadir</span>
        </div>

        <ul className="mt-5">
          {items.map(({ id, icon: Icon, label, to, body }, i) => {
            const isOpen = open === id;
            return (
              <li key={id} style={{ '--i': i + 2 }} className="v-rise">
                <button
                  onClick={() => (to ? navigate(to) : setOpen(isOpen ? null : id))}
                  aria-expanded={to ? undefined : isOpen}
                  className="group w-full min-h-[54px] flex items-center gap-4 px-2 rounded-xl text-left text-base hover:bg-white/[0.05] active:bg-white/[0.08] transition-colors duration-200"
                >
                  <Icon className="text-2xl text-vanta/80 shrink-0" />
                  <span className="flex-1">{label}</span>
                  <BiChevronRight className={`text-xl text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-90' : 'group-hover:translate-x-1'}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pl-12 pr-2 pt-1 pb-5 text-[15px] leading-relaxed text-gray-300">{body}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
          {user && (
            <li>
              <button
                onClick={() => signOut(auth).catch(err => console.error('Logout error:', err))}
                className="w-full min-h-[54px] flex items-center gap-4 px-2 rounded-xl text-left text-red-300 hover:bg-red-500/10 transition-colors duration-200"
              >
                <BiLogOut className="text-2xl" /> Keluar
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
