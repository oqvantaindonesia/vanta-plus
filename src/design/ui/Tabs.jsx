import { useId, useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';

/** Tab dengan garis yang meluncur. tabs: [{ id, label, content }] */
export default function Tabs({ tabs }) {
  const uid = useId();
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find(t => t.id === active) ?? tabs[0];
  if (!current) return null;

  return (
    <section className="max-w-7xl mx-auto pb-12">
      <div role="tablist" className="mx-5 md:mx-12 flex md:justify-start md:gap-10 border-b border-white/[0.08]">
        {tabs.map(t => {
          const on = t.id === current.id;
          return (
            <button
              key={t.id}
              role="tab"
              id={`${uid}-${t.id}`}
              aria-selected={on}
              aria-controls={`${uid}-panel`}
              onClick={() => setActive(t.id)}
              className={`relative flex-1 md:flex-none min-h-[46px] text-[15px] transition-colors duration-200 ${on ? 'text-white font-bold' : 'text-gray-400 hover:text-white'}`}
            >
              {t.label}
              {on && (
                <motion.span
                  layoutId={`${uid}-line`}
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-vanta"
                />
              )}
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-${current.id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="pt-5"
        >
          {current.content}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

Tabs.propTypes = { tabs: PropTypes.array.isRequired };
