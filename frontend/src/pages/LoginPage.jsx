
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import {
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const demoAccounts = [
  {
    role: 'Artist',
    email: 'aria@example.com',
  },
  {
    role: 'Client',
    email: 'client1@example.com',
  },
];

export default function LoginPage() {
  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      const user = await login(email.trim(), password);

      toast.success(`Welcome back, ${user.name || user.email}!`);
      navigate(from, { replace: true });
    } catch (err) {
      const message = err?.message || 'Unable to sign in. Please try again.';

      setError(message);
      toast.error(message);
    }
  }

  function useDemoAccount(accountEmail) {
    setEmail(accountEmail);
    setPassword('Password123!');
    setError('');
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-8 text-white sm:px-6">
      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={{
            x: [0, 80, 0],
            y: [0, 45, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -left-28 -top-28 h-[360px] w-[360px] rounded-full bg-violet-600/30 blur-[110px]"
        />

        <motion.div
          animate={{
            x: [0, -70, 0],
            y: [0, -55, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 17,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[120px]"
        />

        <motion.div
          animate={{
            opacity: [0.1, 0.25, 0.1],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/10 blur-[100px]"
        />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.045] shadow-2xl shadow-black/40 backdrop-blur-2xl lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left branding panel */}
          <motion.section
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative hidden min-h-[650px] overflow-hidden border-r border-white/10 p-10 lg:flex lg:flex-col lg:justify-between"
          >
            <motion.div
              animate={{
                rotate: [0, 8, 0],
                scale: [1, 1.08, 1],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute -right-20 top-20 h-64 w-64 rounded-[70px] border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-cyan-500/10 blur-sm"
            />

            <div className="relative">
              <motion.div
                whileHover={{ scale: 1.03 }}
                className="inline-flex items-center gap-3"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-xl font-black shadow-xl shadow-violet-500/20">
                  A
                </div>

                <div>
                  <h1 className="bg-gradient-to-r from-white via-violet-200 to-cyan-200 bg-clip-text text-2xl font-black tracking-tight text-transparent">
                    ArtistBook
                  </h1>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Creative booking platform
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="mt-24"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-300">
                  Manage. Connect. Perform.
                </p>

                <h2 className="mt-5 max-w-lg text-5xl font-black leading-[1.08] tracking-tight text-white">
                  Your bookings,
                  <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                    beautifully organised.
                  </span>
                </h2>

                <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
                  Discover artists, manage bookings, track progress and keep
                  every event moving from request to completion.
                </p>
              </motion.div>
            </div>

            <div className="relative grid grid-cols-3 gap-3">
              {[
                ['Fast', 'Booking flow'],
                ['Simple', 'Status tracking'],
                ['Secure', 'Role access'],
              ].map(([title, text], index) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.4 + index * 0.1,
                  }}
                  whileHover={{
                    y: -5,
                    borderColor: 'rgba(167,139,250,0.35)',
                  }}
                  className="rounded-2xl border border-white/10 bg-white/[0.045] p-4"
                >
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-1 text-xs text-slate-500">{text}</p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Login panel */}
          <motion.section
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex items-center justify-center p-5 sm:p-10 lg:p-12"
          >
            <div className="w-full max-w-md">
              {/* Mobile logo */}
              <motion.div
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 flex items-center justify-center gap-3 lg:hidden"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-lg font-black shadow-lg shadow-violet-500/20">
                  A
                </div>

                <div>
                  <h1 className="text-xl font-black text-white">ArtistBook</h1>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                    Booking Studio
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <p className="text-sm font-semibold text-violet-300">
                  Welcome back
                </p>

                <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Sign in to continue
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Access your dashboard and manage your artist bookings.
                </p>
              </motion.div>

              <form onSubmit={handleSubmit} className="mt-8">
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        y: -8,
                        scale: 0.97,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: -8,
                        scale: 0.97,
                      }}
                      className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                    >
                      <motion.span
                        animate={{ rotate: [0, -8, 8, 0] }}
                        transition={{ duration: 0.45 }}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-xs"
                      >
                        !
                      </motion.span>

                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                >
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-200"
                  >
                    Email address
                  </label>

                  <div className="group relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-violet-300">
                      @
                    </span>

                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.055] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:bg-white/[0.08] focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.32 }}
                  className="mt-5"
                >
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-200"
                  >
                    Password
                  </label>

                  <div className="group relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-violet-300">
                      ●
                    </span>

                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.055] py-3.5 pl-11 pr-16 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:bg-white/[0.08] focus:ring-4 focus:ring-violet-500/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 transition hover:text-violet-300"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </motion.div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  whileHover={
                    loading
                      ? undefined
                      : {
                          scale: 1.015,
                          boxShadow: '0 16px 40px rgba(139,92,246,0.28)',
                        }
                  }
                  whileTap={loading ? undefined : { scale: 0.98 }}
                  className="group relative mt-7 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-950/30 transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: '-130%' }}
                    whileHover={{ x: '130%' }}
                    transition={{ duration: 0.7 }}
                    className="pointer-events-none absolute inset-y-0 w-20 -skew-x-12 bg-white/20 blur-md"
                  />

                  <span className="relative flex items-center justify-center gap-2">
                    {loading && (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                        className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                      />
                    )}

                    {loading ? 'Signing in...' : 'Sign in'}
                  </span>
                </motion.button>
              </form>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.48 }}
                className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-300">
                      Demo accounts
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Click an account to autofill.
                    </p>
                  </div>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Seeded
                  </span>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {demoAccounts.map((account, index) => (
                    <motion.button
                      key={account.email}
                      type="button"
                      onClick={() => useDemoAccount(account.email)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.55 + index * 0.08,
                      }}
                      whileHover={{
                        y: -2,
                        borderColor: 'rgba(167,139,250,0.35)',
                      }}
                      whileTap={{ scale: 0.98 }}
                      className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-left transition hover:bg-white/[0.07]"
                    >
                      <p className="text-xs font-bold text-violet-300">
                        {account.role}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-400">
                        {account.email}
                      </p>
                    </motion.button>
                  ))}
                </div>

                <p className="mt-3 text-center text-[11px] text-slate-600">
                  Password:{' '}
                  <span className="font-semibold text-slate-400">
                    Password123!
                  </span>
                </p>
              </motion.div>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
