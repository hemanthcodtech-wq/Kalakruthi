import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND_INFO } from '../../services/catalogData';

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const messages = BRAND_INFO.announcements;

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="bg-[#641C34] text-[#FFFBF4] h-9 flex items-center justify-center px-4 overflow-hidden border-b border-[#C5A46D]/20">
      <AnimatePresence mode="wait">
        <motion.p
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
          className="font-ui text-[11px] md:text-xs tracking-[0.14em] uppercase text-center truncate"
        >
          {messages[index]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
