import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar, FileText, AlertCircle, CheckCircle, PlayCircle, ArrowRight, Shield, Eye, Lock } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { testsApi } from '../services/testsApi.js';

export default function InstructionsPage() {
  const { testId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['test', testId],
    queryFn: () => testsApi.get(token, testId),
  });

  const state = useMemo(() => {
    const t = data?.test;
    if (!t) return { canStart: false, message: '' };
    const now = Date.now();
    const start = new Date(t.startAt).getTime();
    const end = new Date(t.endAt).getTime();
    if (now < start) return { canStart: false, message: 'Exam not started yet' };
    if (now > end) return { canStart: false, message: 'Exam window ended' };
    return { canStart: true, message: '' };
  }, [data]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-gray-200 rounded-2xl animate-pulse" />
        <div className="h-64 bg-gray-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
        <h3 className="font-semibold text-red-900 mb-2">Failed to load instructions</h3>
        <p className="text-sm text-red-600">{error.message}</p>
        <button
          onClick={() => navigate('/app')}
          className="mt-4 flex items-center gap-2 text-sm text-red-700 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const test = data?.test;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <div className="flex items-center gap-4">
        <Link
          to="/app"
          state={{ activeTab: 'assigned' }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Tests
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Test Header Card */}
          <div className="bg-white rounded-2xl shadow-card p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700 flex items-center justify-center flex-shrink-0">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="font-heading text-2xl font-bold text-navy-900">{test.title}</h1>
                <p className="mt-1 text-gray-500">{test.description || 'Read the rules carefully before entering the exam.'}</p>
              </div>
            </div>

            {/* Test Info Grid */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-primary-light mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Duration</span>
                </div>
                <p className="text-lg font-bold text-navy-900">{test.durationMinutes} minutes</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-primary-light mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Starts At</span>
                </div>
                <p className="text-lg font-bold text-navy-900">{new Date(test.startAt).toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Instructions Card */}
          <div className="bg-white rounded-2xl shadow-card p-6">
            <h2 className="font-heading text-xl font-bold text-navy-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-light" />
              Instructions & Rules
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Eye className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Fullscreen Required</h3>
                  <p className="text-sm text-gray-600">You must stay in fullscreen mode during the exam. The test will auto-submit if you exit fullscreen twice.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Security Measures</h3>
                  <p className="text-sm text-gray-600">Camera permission is required. Right-click, copy/paste, and text selection are disabled during the attempt.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-4 h-4 text-primary-light" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Tab Switching</h3>
                  <p className="text-sm text-gray-600">No tab switching allowed. Switching tabs repeatedly may trigger auto-submission.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Auto-Save</h3>
                  <p className="text-sm text-gray-600">Answers are auto-saved as you progress. Each question has only one correct answer.</p>
                </div>
              </div>
            </div>

            {/* Warning Message */}
            {state.message && (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-sm font-semibold text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {state.message}
                </p>
              </div>
            )}

            {/* Start Button */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                disabled={!state.canStart}
                onClick={() => navigate(`/app/tests/${testId}/security`)}
                className={`w-full sm:w-auto flex items-center justify-center gap-2 py-4 px-8 rounded-xl text-base font-semibold transition-all duration-200 ${
                  state.canStart
                    ? 'bg-gradient-to-r from-navy-900 to-navy-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <PlayCircle className="w-5 h-5" />
                Start Test
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Sidebar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {/* Exam Window Card */}
          <div className="bg-white rounded-2xl shadow-card p-6">
            <h3 className="font-semibold text-navy-900 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary-light" />
              Exam Window
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Starts</p>
                <p className="text-sm font-semibold text-gray-900">{new Date(test.startAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Ends</p>
                <p className="text-sm font-semibold text-gray-900">{new Date(test.endAt).toLocaleString()}</p>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Duration</p>
                <p className="text-lg font-bold text-navy-900">{test.durationMinutes} minutes</p>
              </div>
            </div>
          </div>

          {/* Status Card */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                state.canStart ? 'bg-green-100' : 'bg-amber-100'
              }`}>
                {state.canStart ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <Clock className="w-5 h-5 text-amber-600" />
                )}
              </div>
              <div>
                <p className="font-semibold text-navy-900">
                  {state.canStart ? 'Ready to Start' : 'Not Available'}
                </p>
                <p className="text-xs text-gray-600">
                  {state.canStart ? 'You can begin the test now' : state.message}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
