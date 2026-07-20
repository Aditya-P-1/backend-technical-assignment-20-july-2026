import { motion } from 'framer-motion';

export default function ErrorState({ message, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -3 }}
      className="relative overflow-hidden rounded-3xl border border-red-400/20 bg-gradient-to-br from-red-950/90 via-red-900/80 to-slate-950 p-8 text-center shadow-2xl shadow-red-950/30"
    >
      {/* Animated Glow */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.25, 0.45, 0.25],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-20 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-red-500 blur-[90px]"
      />

      {/* Error Icon */}
      <motion.div
        initial={{ rotate: -15, scale: 0 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 14,
          delay: 0.1,
        }}
        className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-3xl shadow-lg shadow-red-500/30"
      >
        ⚠️
      </motion.div>

      {/* Heading */}
      <motion.h3
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="relative mt-5 text-xl font-bold text-white"
      >
        Oops!
      </motion.h3>

      {/* Message */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="relative mx-auto mt-3 max-w-md text-sm leading-6 text-red-100/90"
      >
        {message || 'Something went wrong. Please try again.'}
      </motion.p>

      {/* Retry Button */}
      {onRetry && (
        <motion.button
          onClick={onRetry}
          whileHover={{
            scale: 1.05,
            boxShadow: '0 12px 30px rgba(239,68,68,.35)',
          }}
          whileTap={{ scale: 0.96 }}
          className="relative mt-7 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition"
        >
          Try Again
        </motion.button>
      )}
    </motion.div>
  );
}