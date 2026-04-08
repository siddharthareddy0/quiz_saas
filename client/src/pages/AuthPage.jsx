import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';

function validateEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email);
}

// Google Icon Component
function GoogleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { setSession, isAuthed, loading: authLoading } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');
    const name = searchParams.get('name');
    const id = searchParams.get('id');

    if (!token) return;

    setSession(token, { id, name: name || '', email });
    setSearchParams({});
    navigate('/app', { replace: true });
  }, [navigate, searchParams, setSearchParams, setSession]);

  useEffect(() => {
    if (!authLoading && isAuthed) {
      navigate('/app', { replace: true });
    }
  }, [authLoading, isAuthed, navigate]);

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const errors = useMemo(() => {
    const e = {};
    if (!validateEmail(form.email)) e.email = 'Enter a valid email';
    if (!form.password || form.password.length < 6) e.password = 'Minimum 6 characters';
    if (mode === 'register' && !form.name.trim()) e.name = 'Name is required';
    return e;
  }, [form, mode]);

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError('');
    setTouched({ name: true, email: true, password: true });
    if (Object.keys(errors).length) return;

    setFormLoading(true);
    try {
      const { authApi } = await import('../services/authApi.js');
      const result =
        mode === 'login'
          ? await authApi.login(form.email, form.password)
          : await authApi.register({ name: form.name, email: form.email, password: form.password });

      setSession(result.token, result.user);
      navigate('/app', { replace: true });
    } catch (e) {
      setServerError(e.message || 'Something went wrong');
    } finally {
      setFormLoading(false);
    }
  }

  return (
    <div className="bg-gray-50 flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-5xl">
        {/* Main Card Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row">
            {/* Left Side - Character Illustration */}
            <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-blue-50 p-8">
              <div className="relative w-full max-w-[350px]">
                {/* Background Circle */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-[280px] h-[280px] rounded-full bg-blue-100/50" />
                </div>
                {/* Character Image */}
                <img
                  src="/character-3d.png"
                  alt="3D Character"
                  className="relative z-10 w-full h-auto object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                {/* Fallback */}
                <div className="hidden relative z-10 w-full h-64 items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-navy-900 flex items-center justify-center">
                      <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <p className="text-navy-900 font-heading font-bold">Quiz Hosting</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 p-8 lg:p-12">
              {/* Header */}
              <div className="text-center mb-6">
                <h1 className="font-heading text-2xl font-bold text-navy-900">
                  {mode === 'login' ? 'Login to ' : 'Join '}
                  <span className="text-primary-light">Quiz Hosting</span>
                </h1>
                <p className="mt-1 text-gray-500 text-sm">
                  {mode === 'login' 
                    ? 'Continue your learning journey' 
                    : 'Start your learning journey today'}
                </p>
              </div>

              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={() => {
                  const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
                  window.location.href = `${apiBase}/api/auth/google`;
                }}
                className="w-full flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-50"
              >
                <GoogleIcon className="h-4 w-4" />
                {mode === 'login' ? 'Continue with Google' : 'Sign up with Google'}
              </button>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs text-gray-400">or</span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={onSubmit} className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {mode === 'register' && (
                    <motion.div
                      key="name"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-1"
                    >
                      <label className="text-sm font-medium text-gray-700">Full Name *</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                        placeholder="Enter your name"
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20"
                      />
                      {touched.name && errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Email *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20"
                  />
                  {touched.email && errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Password *</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20"
                  />
                  {touched.password && errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>

                {mode === 'login' && (
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-gray-300 text-primary-light"
                      />
                      <span className="text-gray-600">Remember me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => navigate('/forgot-password')}
                      className="text-primary-light hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <AnimatePresence>
                  {serverError && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600"
                    >
                      {serverError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full rounded-xl bg-primary-light px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-500 transition-colors disabled:opacity-60"
                >
                  {formLoading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
                </button>
              </form>

              {/* Toggle Mode */}
              <div className="mt-5 text-center text-sm">
                <span className="text-gray-500">
                  {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setServerError('');
                    setTouched({});
                    setMode((m) => (m === 'login' ? 'register' : 'login'));
                  }}
                  className="font-semibold text-primary-light hover:underline"
                >
                  {mode === 'login' ? 'Sign up' : 'Login'}
                </button>
              </div>

              {/* Terms */}
              <p className="mt-4 text-center text-xs text-gray-400">
                By continuing, you agree to our{' '}
                <Link to="#" className="text-primary-light hover:underline">Terms</Link> &{' '}
                <Link to="#" className="text-primary-light hover:underline">Privacy</Link>
              </p>
            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
}
