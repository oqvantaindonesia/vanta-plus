import PropTypes from 'prop-types';
import { LogoMark, LogoWord } from '../design/ui/Logo';

/** Latar dan logo untuk semua layar akun Vanta+ */
export function AuthBrand({ compact = false }) {
  return (
    <div className="v-rise flex flex-col items-center">
      <LogoMark className={compact ? 'w-20' : 'w-28'} />
      <LogoWord className={`mt-5 ${compact ? 'w-28' : 'w-36'}`} />
      {!compact && <p className="mt-3 text-sm text-gray-300">Streaming Movie Product</p>}
    </div>
  );
}

export default function AuthShell({ children }) {
  return (
    <div className="v-beams min-h-screen flex items-center justify-center px-6 py-14 text-white">
      <div className="w-full max-w-[380px]">
        <AuthBrand compact />
        <div className="mt-10">{children}</div>
      </div>
    </div>
  );
}

export const inputClass = 'w-full h-14 bg-vanta-card/80 border border-white/[0.08] rounded-2xl pl-[52px] pr-4 text-white text-base placeholder-gray-400 focus:outline-none focus:border-vanta/60 focus:bg-vanta-card transition-colors duration-200';
export const primaryBtn = 'v-press group w-full h-14 flex items-center justify-center gap-3 rounded-2xl bg-vanta hover:bg-white text-vanta-ink font-bold text-base disabled:opacity-60';
export const secondaryBtn = 'v-press w-full h-14 flex items-center justify-center gap-3 rounded-2xl bg-vanta-card/80 border border-white/10 hover:border-white/30 text-white font-medium text-base disabled:opacity-60';

AuthBrand.propTypes = { compact: PropTypes.bool };
AuthShell.propTypes = { children: PropTypes.node };
