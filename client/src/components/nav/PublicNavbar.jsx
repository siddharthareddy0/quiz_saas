import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';

export default function PublicNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthed } = useAuth();
  const isAuthPage = location.pathname === '/auth';

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/90 backdrop-blur-lg shadow-sm"
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo and App Name */}
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 shadow-md"
          >
            <GraduationCap className="h-6 w-6 text-white" />
          </motion.div>
          <div className="leading-tight">
            <div
              className="font-heading text-lg font-bold text-navy-900 cursor-pointer tracking-tight"
              onClick={() => navigate('/')}
            >
              Quiz Hosting
            </div>
            <div className="text-xs font-medium text-gray-500">Secure exams for serious outcomes</div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-3">
          {isAuthed ? (
            <button
              onClick={() => navigate('/app')}
              className="rounded-lg bg-primary-light px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-blue-500 hover:shadow-lg hover:-translate-y-0.5"
            >
              Dashboard
            </button>
          ) : isAuthPage ? null : (
            <>
              <button
                onClick={() => navigate('/auth')}
                className="rounded-lg border-2 border-navy-900 px-5 py-2 text-sm font-semibold text-navy-900 transition-all duration-200 hover:bg-navy-900 hover:text-white"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/auth')}
                className="rounded-lg bg-primary-light px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-blue-500 hover:shadow-lg hover:-translate-y-0.5"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}
