import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { BiArrowBack, BiTime, BiTrash } from 'react-icons/bi';
import { auth, db } from '../../firebase';
import { removeFromContinueWatching } from '../../utils/continueWatching';
import { toDetailPath } from '../../pages/Home/urlUtils';
import SEO from '../../pages/Home/SEO';

const POSTER = 'https://image.tmdb.org/t/p/w185';

/** Riwayat tontonan — memakai data continue_watching yang sudah ada */
export default function HistoryPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(undefined); // undefined = masih dicek
  const [items, setItems] = useState(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!user) { setItems(user === null ? [] : null); return; }
    const q = query(collection(db, 'users', user.uid, 'continue_watching'), orderBy('updatedAt', 'desc'), limit(20));
    return onSnapshot(q, (snap) => setItems(snap.docs.map(d => d.data())), () => setItems([]));
  }, [user]);

  const open = (item) => {
    const search = item.mediaType === 'tv' && item.season && item.episode ? `?season=${item.season}&episode=${item.episode}` : '';
    const title = (item.title || '').replace(/\s*-\s*S\d+E\d+.*$/, '');
    navigate({ pathname: toDetailPath(item.mediaType, item.id, title), search }, { state: { from: '/history' } });
  };

  return (
    <div className="min-h-screen bg-vanta-bg text-white px-4 md:px-10 pt-[calc(env(safe-area-inset-top)+0.75rem)] md:pt-10 pb-12">
      <SEO title="Riwayat Tontonan" />
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-1 mb-5 -ml-2">
          <button onClick={() => navigate('/profile')} aria-label="Kembali" className="v-press w-11 h-11 rounded-full flex items-center justify-center text-[22px] hover:bg-white/10"><BiArrowBack /></button>
          <h1 className="text-2xl font-bold">Riwayat Tontonan</h1>
        </div>

        {items === null && (
          <div className="space-y-3">{[0, 1, 2, 3].map(i => <div key={i} className="h-24 rounded-2xl bg-white/[0.05] v-skeleton" />)}</div>
        )}

        {items?.length === 0 && (
          <div className="v-rise text-center pt-24">
            <BiTime className="text-5xl text-gray-500 mx-auto" />
            <p className="mt-4 text-lg font-medium">{user ? 'Belum ada tontonan' : 'Masuk untuk melihat riwayat'}</p>
            <p className="mt-1 text-gray-300 text-[15px]">Judul yang kamu buka akan muncul di sini.</p>
            <button
              onClick={() => (user ? navigate('/search') : window.dispatchEvent(new Event('openAuthModal')))}
              className="v-press mt-6 h-[52px] px-8 rounded-2xl bg-vanta hover:bg-white text-vanta-ink font-bold"
            >
              {user ? 'Jelajahi' : 'Masuk'}
            </button>
          </div>
        )}

        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {items?.map(item => (
              <motion.li key={item.id} layout exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.25 }} className="flex items-center rounded-2xl hover:bg-white/[0.05] transition-colors">
                <button onClick={() => open(item)} className="flex-1 min-w-0 flex items-center gap-4 p-2 text-left">
                  <img src={item.poster_path ? `${POSTER}${item.poster_path}` : '/placeholder.svg'} alt="" className="w-16 aspect-[2/3] rounded-lg object-cover bg-vanta-card shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-medium line-clamp-2">{item.title}</span>
                    <span className="block text-sm text-gray-400 mt-1">
                      {new Date(item.updatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </span>
                </button>
                <button onClick={() => removeFromContinueWatching(user.uid, item.id)} aria-label={`Hapus ${item.title} dari riwayat`} className="v-press w-11 h-11 mr-1 shrink-0 flex items-center justify-center text-xl text-gray-400 hover:text-white">
                  <BiTrash />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
