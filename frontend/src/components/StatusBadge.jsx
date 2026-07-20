import { motion } from 'framer-motion';
import { STATUS_LABELS, STATUS_STYLES } from '../lib/bookingStatus';

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-200 text-slate-600';
  const label = STATUS_LABELS[status] || status;

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.06 }}
      transition={{
        duration: 0.25,
        type: 'spring',
        stiffness: 260,
      }}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${style}`}
    >
      <motion.span
        animate={{
          scale: [1, 1.35, 1],
          opacity: [0.7, 1, 0.7],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="h-2 w-2 rounded-full bg-current"
      />

      {label}
    </motion.span>
  );
}