import { motion } from 'framer-motion';

export default function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="relative flex items-center justify-center">
        {/* Glow */}
        <motion.div
          animate={{
            scale: [1, 1.35, 1],
            opacity: [0.2, 0.45, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute h-24 w-24 rounded-full bg-violet-500 blur-3xl"
        />

        {/* Outer Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute h-16 w-16 rounded-full border-[3px] border-cyan-400/20 border-t-cyan-400"
        />

        {/* Middle Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute h-11 w-11 rounded-full border-[3px] border-violet-400/20 border-t-violet-500"
        />

        {/* Center Dot */}
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
          }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
          }}
          className="h-3 w-3 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/60"
        />
      </div>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: [0.5, 1, 0.5],
          y: 0,
        }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
        }}
        className="mt-8 text-sm font-medium tracking-wide text-slate-500"
      >
        {label}
      </motion.p>
    </div>
  );
}