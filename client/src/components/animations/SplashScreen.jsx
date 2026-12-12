import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../../assets/logo.png';

export default function SplashScreen() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem('kalakruti-splash-seen');
  });

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('kalakruti-splash-seen', 'true');
    const timer = setTimeout(() => {
      setVisible(false);
    }, 1750);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FFFBF4] textile-bg overflow-hidden"
        >
          {/* Burgundy fabric curtain */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            style={{ originX: 0 }}
            className="absolute inset-0 bg-[#641C34]/95"
          />

          {/* Champagne gold decorative border frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative z-10 flex flex-col items-center px-10 py-10 bg-[#FFFBF4]/95 border border-[#C5A46D]/60 shadow-lg"
          >
            <motion.img
              src={logo}
              alt="Kalakruti"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="h-16 md:h-20 w-auto object-contain mb-5"
            />
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.15em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.6, delay: 0.55 }}
              className="font-luxury text-sm md:text-base uppercase text-[#641C34]"
            >
              Tradition, Reimagined.
            </motion.p>

            {/* Thin golden loading line */}
            <div className="mt-6 h-[1px] w-44 bg-[#C5A46D]/25 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.1, delay: 0.3, ease: 'easeInOut' }}
                className="h-full w-full bg-[#C5A46D]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
