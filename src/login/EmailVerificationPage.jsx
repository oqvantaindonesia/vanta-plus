import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { applyActionCode } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { FaCheckCircle } from 'react-icons/fa';
import { BiLoaderAlt, BiErrorCircle } from 'react-icons/bi';
import AuthShell, { primaryBtn, secondaryBtn } from './AuthShell';
import SEO from '../pages/Home/SEO';

export default function EmailVerificationPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const oobCode = queryParams.get('oobCode');
    const mode = queryParams.get('mode');

    if (!oobCode || mode !== 'verifyEmail') {
      setError('Tautan tidak lengkap. Buka lagi tautan persis dari emailmu.');
      setLoading(false);
      return;
    }

    const processVerification = async () => {
      try {
        // 1. Actually verify the email token with Firebase
        await applyActionCode(auth, oobCode);

        // 2. Wait for Firebase to finish resolving the local session.
        await auth.authStateReady();

        // 3. If they opened the link on the SAME device they registered on,
        //    currentUser will be present — reload it to get the fresh emailVerified: true
        //    token, then write it to Firestore immediately.
        //
        //    If they opened it on a DIFFERENT device (e.g. mobile after registering on Mac),
        //    currentUser is null here. In that case we skip the Firestore write —
        //    it will be done by saveUserToFirestore() the next time they log in on any device,
        //    because signInWithEmailAndPassword always returns a fresh ID token from the server.
        if (auth.currentUser) {
          await auth.currentUser.reload();
          const u = auth.currentUser;
          if (u.emailVerified) {
            const ref = doc(db, 'users', u.uid);
            await setDoc(ref, { emailVerified: true }, { merge: true });
          }
        }

        setSuccess(true);
      } catch {
        setError('Tautan verifikasi sudah tidak berlaku.');
      } finally {
        setLoading(false);
      }
    };

    processVerification();
  }, [location.search]);

  return (
    <AuthShell>
      <SEO title="Verifikasi Email — Vanta+" noSuffix />

      {loading ? (
        <div className="flex flex-col items-center gap-4">
          <BiLoaderAlt className="text-vanta animate-spin text-4xl" />
          <p className="text-gray-300">Memverifikasi emailmu…</p>
        </div>
      ) : (
        <div className="v-rise flex flex-col items-center gap-4 text-center">
          {success
            ? <FaCheckCircle className="v-pop text-green-400 text-5xl" />
            : <BiErrorCircle className="v-pop text-red-400 text-6xl" />}
          <h2 className="text-2xl font-bold">{success ? 'Email terverifikasi' : 'Verifikasi gagal'}</h2>
          <p className="text-gray-300 text-[15px] leading-relaxed">{success ? 'Akunmu sudah aktif. Selamat menonton!' : error}</p>
          <Link to="/" className={success ? primaryBtn : secondaryBtn}>Ke Beranda</Link>
        </div>
      )}
    </AuthShell>
  );
}
