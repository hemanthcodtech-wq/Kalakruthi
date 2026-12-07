import { AnimatePresence, motion } from 'framer-motion';
import { useUIStore } from '../../stores/uiStore';

export default function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-[80] space-y-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={`px-5 py-3 text-xs font-ui tracking-wide shadow-md border ${
              toast.type === 'error'
                ? 'bg-[#481323] text-[#FFFBF4] border-[#C5A46D]/40'
                : 'bg-[#241A17] text-[#FFFBF4] border-[#C5A46D]/40'
            }`}
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
