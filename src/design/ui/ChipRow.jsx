import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { BiChevronLeft, BiChevronRight } from 'react-icons/bi';

const arrow = 'v-press hidden [@media(hover:hover)]:flex w-10 h-10 shrink-0 items-center justify-center rounded-xl text-xl text-gray-300 hover:text-white hover:bg-white/10';

/** Baris pilihan genre: geser dengan jari, atau tombol panah di PC. */
export default function ChipRow({ options, activeId, onSelect }) {
  const rowRef = useRef(null);

  // Genre aktif selalu terlihat di tengah baris
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector('[aria-pressed="true"]');
    if (chip) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2, behavior: 'smooth' });
  }, [activeId]);

  const scroll = (dir) => rowRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });

  return (
    <div className="mt-3 flex items-center gap-1">
      <button onClick={() => scroll(-1)} aria-label="Genre sebelumnya" className={arrow}><BiChevronLeft /></button>
      <div ref={rowRef} className="relative flex-1 min-w-0 flex gap-2 overflow-x-auto hide-scrollbar py-1">
        {options.map(({ id, name }) => {
          const on = id === activeId;
          return (
            <button
              key={id ?? 'trending'}
              onClick={() => onSelect(id)}
              aria-pressed={on}
              className={`v-press shrink-0 px-4 h-10 rounded-xl text-[13px] font-medium whitespace-nowrap ${on ? 'bg-vanta text-vanta-ink' : 'bg-white/[0.07] text-gray-300 hover:bg-white/[0.14] hover:text-white'}`}
            >
              {name}
            </button>
          );
        })}
      </div>
      <button onClick={() => scroll(1)} aria-label="Genre berikutnya" className={arrow}><BiChevronRight /></button>
    </div>
  );
}

ChipRow.propTypes = {
  options: PropTypes.array.isRequired,
  activeId: PropTypes.number,
  onSelect: PropTypes.func.isRequired,
};
