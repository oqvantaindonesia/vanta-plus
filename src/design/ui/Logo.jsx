import PropTypes from 'prop-types';

const MARK = '/vanta-mark.png';
const WORD = '/vanta-wordmark.png';

/** Simbol V Vanta+ */
export function LogoMark({ className = 'w-10', shine = true }) {
  return (
    <span className={`${shine ? 'v-shine' : 'block'} shrink-0 ${className}`} style={{ '--logo': `url(${MARK})` }}>
      <img src={MARK} alt="" width={553} height={332} draggable={false} className="block w-full h-auto" />
    </span>
  );
}

/** Tulisan VANTA+ */
export function LogoWord({ className = 'w-28' }) {
  return <img src={WORD} alt="Vanta+" width={858} height={100} draggable={false} className={`block h-auto shrink-0 ${className}`} />;
}

LogoMark.propTypes = { className: PropTypes.string, shine: PropTypes.bool };
LogoWord.propTypes = { className: PropTypes.string };
