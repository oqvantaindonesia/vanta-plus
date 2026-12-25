import { useEffect, useState } from 'react';

const KEY = 'vanta_reduce_motion';
const EVENT = 'vanta-motion';

const read = () => {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
};

/** Pilihan "Kurangi animasi" di menu Pengaturan. Mengembalikan [aktif, ubah]. */
export function useReduceMotionPref() {
  const [reduce, setReduce] = useState(read);

  useEffect(() => {
    const sync = (e) => setReduce(e.detail);
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduce);
  }, [reduce]);

  const update = (value) => {
    try { localStorage.setItem(KEY, value ? '1' : '0'); } catch { /* abaikan */ }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
  };

  return [reduce, update];
}
