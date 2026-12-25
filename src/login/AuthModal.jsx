import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';
import { BiX, BiEnvelope, BiLockAlt, BiUser, BiShow, BiHide, BiRightArrowAlt, BiLoaderAlt, BiErrorCircle } from 'react-icons/bi';
import { AuthBrand, inputClass, primaryBtn } from './AuthShell';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  updateProfile 
} from 'firebase/auth';
import { doc, getDoc, setDoc, runTransaction, serverTimestamp } from 'firebase/firestore';

// Kunci Turnstile milik situsmu sendiri (Cloudflare). Kosong = captcha tidak ditampilkan.
const TURNSTILE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

const FIREBASE_ERRORS = {
  'auth/invalid-email':               'Alamat email tidak valid.',
  'auth/user-not-found':              'Belum ada akun dengan email ini.',
  'auth/wrong-password':              'Password salah. Coba lagi.',
  'auth/invalid-credential':          'Email atau password salah.',
  'auth/email-already-in-use':        'Email ini sudah terdaftar. Silakan masuk.',
  'auth/weak-password':               'Password minimal 6 karakter.',
  'auth/too-many-requests':           'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
  'auth/network-request-failed':      'Koneksi bermasalah. Periksa internetmu.',
  'auth/operation-not-allowed':       'Login email belum diaktifkan di Firebase.',
  'auth/user-disabled':               'Akun ini dinonaktifkan.',
};

const getFirebaseError = (err) => {
  const code = err?.code || '';
  return FIREBASE_ERRORS[code] || 'Terjadi kesalahan. Coba lagi.';
};

// Upsert user profile in Firestore (merge so existing data is not overwritten)
const saveUserToFirestore = async (user, isNewSignup = false) => {
  const ref = doc(db, 'users', user.uid);
  const baseData = {
    uid: user.uid,
    displayName: user.displayName || null,
    email: user.email,
    photoURL: user.photoURL || null,
    emailVerified: user.emailVerified || false,
    lastLoginAt: serverTimestamp(),
  };

  if (isNewSignup) {
    let isFirst = false;
    try {
      const markerRef = doc(db, 'meta', 'firstMember');
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(markerRef);
        if (!snap.exists()) {
          tx.set(markerRef, { uid: user.uid, email: user.email, claimedAt: serverTimestamp() });
          isFirst = true;
        }
      });
    } catch {
      // Fallback jika Firestore rules /meta/firstMember belum di-publish
      try {
        if (!localStorage.getItem('vanta_first_member_claimed')) {
          localStorage.setItem('vanta_first_member_claimed', user.uid);
          isFirst = true;
        }
      } catch { /* abaikan */ }
    }

    if (isFirst) {
      baseData.plan = 'Member Ultra';
      baseData.tier = 'ultra';
      baseData.credit = 'Sampai Kiamat';
      baseData.isFirstMember = true;
      try {
        localStorage.setItem('vanta_membership', JSON.stringify({
          uid: user.uid,
          plan: 'Member Ultra',
          tier: 'ultra',
          credit: 'Sampai Kiamat',
        }));
      } catch { /* abaikan */ }
    }
  } else {
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const d = snap.data();
        if (d.tier === 'ultra') {
          localStorage.setItem('vanta_membership', JSON.stringify({
            uid: user.uid,
            plan: d.plan || 'Member Ultra',
            tier: 'ultra',
            credit: d.credit || 'Sampai Kiamat',
          }));
        }
      }
    } catch { /* abaikan */ }
  }

  await setDoc(ref, baseData, { merge: true });
};

export default function AuthModal({ isOpen, onClose }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Cloudflare Turnstile
  const turnstileRef = useRef(null);
  const turnstileWidgetId = useRef(null);

  useEffect(() => {
    if (!isOpen || !TURNSTILE_KEY) return;

    const renderWidget = () => {
      if (!turnstileRef.current || !window.turnstile) return;
      if (turnstileWidgetId.current !== null) {
        try { window.turnstile.remove(turnstileWidgetId.current); } catch (_) {}
      }
      turnstileWidgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_KEY,
        theme: 'dark',
      });
    };

    // If Turnstile already loaded before this modal opened, render immediately
    if (window._turnstileReady || window.turnstile) {
      setTimeout(renderWidget, 100); // small delay for modal DOM to mount
    } else {
      // Wait for the onload event fired from index.html
      window.addEventListener('turnstile-ready', renderWidget, { once: true });
    }

    return () => {
      window.removeEventListener('turnstile-ready', renderWidget);
      if (turnstileWidgetId.current !== null && window.turnstile) {
        try { window.turnstile.remove(turnstileWidgetId.current); } catch (_) {}
        turnstileWidgetId.current = null;
      }
    };
  }, [isOpen]);


  // Clear errors when switching tabs
  const handleSwitchTab = (toLogin) => {
    setIsLogin(toLogin);
    setError('');
    setShowReset(false);
    setResetSent(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setLoading(true);
    setError('');
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetSent(true);
    } catch (err) {
      setError(getFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Sign in with email/password
        const result = await signInWithEmailAndPassword(auth, email, password);

        saveUserToFirestore(result.user).catch(console.error);
      } else {
        // Akun langsung aktif: tanpa verifikasi email
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user, { displayName: name }).catch(console.error);
        await saveUserToFirestore(user, true).catch(console.error);
        window.dispatchEvent(new Event('vanta-user-updated'));
      }
      onClose();
    } catch (err) {
      setError(getFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  // Tutup dengan Esc dan kunci scroll halaman di belakangnya
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const view = showReset ? 'reset' : isLogin ? 'login' : 'signup';
  const heading = {
    login:  ['Selamat Datang', 'Nikmati hiburan tanpa batas di Vanta+'],
    signup: ['Buat Akun', 'Simpan film dan lanjutkan tontonan di semua perangkat'],
    reset:  ['Lupa Password', 'Kami kirim tautan untuk membuat password baru'],
  }[view];
  const iconClass = 'absolute left-[18px] top-1/2 -translate-y-1/2 text-[22px] text-gray-300 pointer-events-none';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] bg-black/70 md:backdrop-blur-sm overflow-y-auto"
        >
          <div className="min-h-full flex items-center justify-center md:p-6">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={heading[0]}
              initial={{ y: 40, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 24, scale: 0.98 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="v-beams relative w-full min-h-[100svh] md:min-h-0 md:max-w-[440px] md:rounded-[28px] md:border md:border-white/10 text-white flex flex-col justify-center px-6 md:px-9 pt-[calc(env(safe-area-inset-top)+3.5rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)] md:py-12"
            >
              <button
                onClick={onClose}
                aria-label="Tutup"
                className="v-press absolute top-[calc(env(safe-area-inset-top)+0.75rem)] right-3 w-11 h-11 rounded-full flex items-center justify-center text-[26px] text-gray-300 hover:text-white hover:bg-white/10"
              >
                <BiX />
              </button>

              <div className="w-full max-w-[380px] mx-auto">
                <AuthBrand />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={view}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-center mt-9 mb-7">
                      <h2 className="text-[26px] font-bold">{heading[0]}</h2>
                      <p className="mt-2 text-[15px] leading-snug text-gray-300 text-balance max-w-[260px] mx-auto">{heading[1]}</p>
                    </div>

                    {error && (
                      <div key={error} role="alert" className="v-shake flex items-start gap-2.5 mb-4 bg-red-500/10 border border-red-500/30 rounded-2xl px-4 py-3">
                        <BiErrorCircle className="text-red-400 text-xl shrink-0" />
                        <p className="text-red-200 text-sm leading-snug">{error}</p>
                      </div>
                    )}

                    {view === 'reset' && (resetSent ? (
                      <div className="flex flex-col items-center gap-4 text-center">
                        <FaCheckCircle className="v-pop text-green-400 text-5xl" />
                        <p className="text-gray-300 text-[15px]">Email terkirim. Cek kotak masukmu untuk tautan reset password.</p>
                        <button type="button" onClick={() => { setShowReset(false); setResetSent(false); setError(''); }} className={primaryBtn}>Kembali ke Masuk</button>
                      </div>
                    ) : (
                      <form className="space-y-3" onSubmit={handleForgotPassword}>
                        <div className="relative">
                          <BiEnvelope className={iconClass} />
                          <input type="email" required autoComplete="email" aria-label="Email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="Email" className={inputClass} />
                        </div>
                        <button type="submit" disabled={loading} className={primaryBtn}>
                          {loading && <BiLoaderAlt className="animate-spin text-xl" />}
                          Kirim Tautan
                        </button>
                        <button type="button" onClick={() => { setShowReset(false); setError(''); }} className="w-full min-h-[44px] text-sm text-gray-300 hover:text-white transition-colors">
                          Kembali ke Masuk
                        </button>
                      </form>
                    ))}

                    {(view === 'login' || view === 'signup') && (
                      <>
                        <form className="space-y-3" onSubmit={handleSubmit}>
                          {!isLogin && (
                            <div className="relative">
                              <BiUser className={iconClass} />
                              <input type="text" required autoComplete="name" aria-label="Nama lengkap" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap" className={inputClass} />
                            </div>
                          )}
                          <div className="relative">
                            <BiEnvelope className={iconClass} />
                            <input type="email" required autoComplete="email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={inputClass} />
                          </div>
                          <div className="relative">
                            <BiLockAlt className={iconClass} />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required
                              autoComplete={isLogin ? 'current-password' : 'new-password'}
                              aria-label="Password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Password"
                              className={`${inputClass} !pr-14`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(v => !v)}
                              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                              className="v-press absolute right-1.5 top-1.5 w-11 h-11 flex items-center justify-center text-[22px] text-gray-300 hover:text-white"
                            >
                              {showPassword ? <BiShow key="on" className="v-pop" /> : <BiHide key="off" className="v-pop" />}
                            </button>
                          </div>

                          {isLogin && (
                            <div className="flex justify-end !mt-0">
                              <button type="button" onClick={() => { setShowReset(true); setResetEmail(email); setError(''); }} className="min-h-[44px] text-sm text-gray-300 hover:text-white transition-colors">
                                Lupa password?
                              </button>
                            </div>
                          )}
                          <div ref={turnstileRef} className="flex justify-center empty:hidden" />

                          <button type="submit" disabled={loading} className={primaryBtn}>
                            {loading && <BiLoaderAlt className="animate-spin text-xl" />}
                            {isLogin ? 'Masuk' : 'Daftar'}
                            {!loading && <BiRightArrowAlt className="text-2xl transition-transform duration-200 group-hover:translate-x-1" />}
                          </button>
                        </form>

                        <p className="mt-5 text-center text-[15px] text-gray-300">
                          {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
                          <button type="button" onClick={() => handleSwitchTab(!isLogin)} className="min-h-[44px] px-1 font-bold text-white hover:underline underline-offset-4">
                            {isLogin ? 'Daftar sekarang' : 'Masuk'}
                          </button>
                        </p>
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
