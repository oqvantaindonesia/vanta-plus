import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { BiArrowBack, BiFullscreen, BiServer, BiShield } from 'react-icons/bi';

/** Bingkai pemutar: judul, layar penuh, perisai pop-up opsional, dan pilihan server. */
export default function PlayerFrame({ title, sources, sourceIdx, onSource, onClose, iframeSrc, iframeTitle, ready }) {
  const boxRef = useRef(null);
  const [loadedSrc, setLoadedSrc] = useState('');
  const [shield, setShield] = useState(false);
  const loaded = loadedSrc === iframeSrc;
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled;

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl shadow-black">
      <div className="flex items-center gap-1 px-1.5 h-14">
        {onClose && (
          <button onClick={onClose} aria-label="Tutup pemutar" className="v-press w-11 h-11 rounded-full flex items-center justify-center text-[21px] hover:bg-white/10">
            <BiArrowBack />
          </button>
        )}
        <p className="flex-1 min-w-0 truncate text-[15px] font-medium text-white pl-1">{title}</p>
        <button
          onClick={() => {
            setLoadedSrc('');
            setShield((s) => !s);
          }}
          aria-pressed={shield}
          aria-label={shield ? 'Matikan perisai pop-up ketat' : 'Aktifkan perisai pop-up ketat'}
          title={shield ? 'Perisai ketat aktif (klik untuk matikan jika video gagal dimuat)' : 'Aktifkan perisai pop-up ketat (mode sandbox)'}
          className={`v-press h-9 px-2.5 rounded-full flex items-center gap-1.5 text-xs font-medium transition-colors ${shield ? 'bg-vanta text-vanta-ink' : 'text-gray-300 hover:bg-white/10'}`}
        >
          <BiShield className="text-[17px]" />
          <span className="hidden sm:inline">{shield ? 'Perisai Aktif' : 'Perisai'}</span>
        </button>
        {canFullscreen && (
          <button
            onClick={() => boxRef.current?.requestFullscreen?.()}
            aria-label="Layar penuh"
            className="v-press w-11 h-11 rounded-full flex items-center justify-center text-[21px] hover:bg-white/10"
          >
            <BiFullscreen />
          </button>
        )}
      </div>

      <div ref={boxRef} className="relative w-full aspect-video bg-black">
        {!loaded && (
          <div className="absolute inset-0 v-skeleton flex items-center justify-center">
            <span className="w-9 h-9 rounded-full border-[3px] border-vanta/25 border-t-vanta animate-spin" />
          </div>
        )}
        {ready && (
          <iframe
            key={`${iframeSrc}-${shield ? 'sb' : 'std'}`}
            src={iframeSrc}
            title={iframeTitle}
            onLoad={() => setLoadedSrc(iframeSrc)}
            sandbox={shield ? 'allow-scripts allow-same-origin allow-forms allow-presentation' : undefined}
            allow="fullscreen *; picture-in-picture *; autoplay *; encrypted-media *; screen-wake-lock *;"
            allowFullScreen
            webkitallowfullscreen="true"
            mozallowfullscreen="true"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
      </div>

      <div className="flex items-center gap-2 px-3 py-3 overflow-x-auto hide-scrollbar">
        <BiServer className="text-gray-400 text-lg shrink-0" aria-hidden="true" />
        {sources.map((src, idx) => (
          <button
            key={src.name}
            onClick={() => onSource(idx)}
            aria-pressed={sourceIdx === idx}
            className={`relative shrink-0 h-9 px-3.5 rounded-xl text-xs font-medium transition-colors duration-200 ${sourceIdx === idx ? 'text-vanta-ink' : 'text-gray-300 bg-white/[0.06] hover:bg-white/[0.12]'}`}
          >
            {sourceIdx === idx && (
              <motion.span layoutId="player-source" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-xl bg-vanta" />
            )}
            <span className="relative">{src.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

PlayerFrame.propTypes = {
  title: PropTypes.string,
  sources: PropTypes.array.isRequired,
  sourceIdx: PropTypes.number.isRequired,
  onSource: PropTypes.func.isRequired,
  onClose: PropTypes.func,
  iframeSrc: PropTypes.string.isRequired,
  iframeTitle: PropTypes.string,
  ready: PropTypes.bool,
};
