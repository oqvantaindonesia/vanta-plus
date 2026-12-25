import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { verifyPasswordResetCode, confirmPasswordReset } from 'firebase/auth';
import { auth } from '../firebase';
import { FaCheckCircle } from 'react-icons/fa';
import { BiLockAlt, BiLoaderAlt, BiErrorCircle } from 'react-icons/bi';
import AuthShell, { inputClass, primaryBtn, secondaryBtn } from './AuthShell';
import SEO from '../pages/Home/SEO';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [validating, setValidating] = useState(true);

  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const oobCode = queryParams.get('oobCode');
  const mode = queryParams.get('mode');

  useEffect(() => {
    if (!oobCode || mode !== 'resetPassword') {
      setError('Tautan tidak lengkap. Buka lagi tautan persis dari emailmu.');
      setValidating(false);
      return;
    }

    // Verify the password reset code
    verifyPasswordResetCode(auth, oobCode)
      .then((email) => {
        setEmail(email);
        setValidating(false);
      })
      .catch(() => {
        setError('Tautan reset sudah tidak berlaku. Minta tautan baru.');
        setValidating(false);
      });
  }, [oobCode, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setSuccess(true);
    } catch (err) {
      setError('Password gagal diperbarui. Minta tautan baru lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <AuthShell>
        <BiLoaderAlt className="mx-auto text-vanta animate-spin text-4xl" />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <SEO title="Password Baru — Vanta+" noSuffix />

      {success ? (
        <div className="v-rise flex flex-col items-center gap-4 text-center">
          <FaCheckCircle className="v-pop text-green-400 text-5xl" />
          <h2 className="text-2xl font-bold">Password diperbarui</h2>
          <p className="text-gray-300 text-[15px]">Sekarang kamu bisa masuk dengan password baru.</p>
          <Link to="/" className={primaryBtn}>Ke Beranda</Link>
        </div>
      ) : (
        <div className="v-rise">
          <h2 className="text-2xl font-bold text-center">Password Baru</h2>
          {email && <p className="mt-2 text-gray-300 text-[15px] text-center break-all">untuk {email}</p>}

          <div className="mt-7 space-y-3">
            {error && (
              <div key={error} role="alert" className="v-shake flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 rounded-2xl px-4 py-3">
                <BiErrorCircle className="text-red-400 text-xl shrink-0" />
                <p className="text-red-200 text-sm leading-snug">{error}</p>
              </div>
            )}

            {email ? (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="relative">
                  <BiLockAlt className="absolute left-[18px] top-1/2 -translate-y-1/2 text-[22px] text-gray-300 pointer-events-none" />
                  <input type="password" required autoComplete="new-password" aria-label="Password baru" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password baru" className={inputClass} />
                </div>
                <button type="submit" disabled={loading} className={primaryBtn}>
                  {loading && <BiLoaderAlt className="animate-spin text-xl" />}
                  Simpan Password
                </button>
              </form>
            ) : (
              <Link to="/" className={secondaryBtn}>Ke Beranda</Link>
            )}
          </div>
        </div>
      )}
    </AuthShell>
  );
}
