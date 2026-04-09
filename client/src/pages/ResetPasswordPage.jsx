import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState({ password: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [serverMessage, setServerMessage] = useState('');
  const [serverError, setServerError] = useState('');

  const errors = useMemo(() => {
    const e = {};
    if (!password || password.length < 6) e.password = 'Minimum 6 characters';
    if (confirm !== password) e.confirm = 'Passwords do not match';
    if (!token) e.token = 'Missing reset token';
    if (!email) e.email = 'Missing email';
    return e;
  }, [confirm, email, password, token]);

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError('');
    setServerMessage('');
    setTouched({ password: true, confirm: true });
    if (Object.keys(errors).length) return;

    setLoading(true);
    try {
      const { authApi } = await import('../services/authApi.js');
      const res = await authApi.resetPassword({ email, token, password });
      setServerMessage(res?.message || 'Password updated successfully.');
    } catch (e) {
      setServerError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-80px)] flex items-center justify-center py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <div className="text-center mb-6">
            <h1 className="font-heading text-2xl font-bold text-navy-900">Reset Password</h1>
            <p className="mt-1 text-gray-500 text-sm">
              Set a new password for {email || 'your account'}.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                placeholder="••••••••"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20"
              />
              {touched.password && errors.password && (
                <p className="text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Confirm Password</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, confirm: true }))}
                placeholder="••••••••"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20"
              />
              {touched.confirm && errors.confirm && (
                <p className="text-xs text-red-500">{errors.confirm}</p>
              )}
            </div>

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

            <AnimatePresence>
              {serverMessage && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-600"
                >
                  {serverMessage}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-primary-light px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-500 transition-colors disabled:opacity-60"
            >
              {loading ? 'Please wait...' : 'Update password'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/auth')}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Back to login
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
