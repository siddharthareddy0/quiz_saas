import { useMutation, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Shield, Monitor, Camera, CheckCircle, AlertCircle, PlayCircle, Loader2 } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { attemptsApi } from '../services/attemptsApi.js';
import { testsApi } from '../services/testsApi.js';

async function requestCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
  stream.getTracks().forEach((t) => t.stop());
  return true;
}

async function enterFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement) {
    await el.requestFullscreen();
  }
}

export default function SecurityGatePage() {
  const { testId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [cameraOk, setCameraOk] = useState(false);
  const [fsOk, setFsOk] = useState(Boolean(document.fullscreenElement));
  const [err, setErr] = useState('');

  const { data: testData } = useQuery({
    queryKey: ['test-exam-meta', testId],
    queryFn: () => testsApi.get(token, testId),
  });

  const canStart = useMemo(() => {
    const t = testData?.test;
    if (!t) return false;
    const now = Date.now();
    return now >= new Date(t.startAt).getTime() && now <= new Date(t.endAt).getTime();
  }, [testData]);

  useEffect(() => {
    const onFs = () => setFsOk(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const startMut = useMutation({
    mutationFn: () => attemptsApi.start(token, testId),
  });

  async function handleFullscreen() {
    setErr('');
    try {
      await enterFullscreen();
      setFsOk(Boolean(document.fullscreenElement));
    } catch (e) {
      setErr('Fullscreen permission is required');
    }
  }

  async function handleCamera() {
    setErr('');
    try {
      await requestCamera();
      setCameraOk(true);
    } catch (e) {
      setErr('Camera permission is required');
      setCameraOk(false);
    }
  }

  async function handleContinue() {
    setErr('');
    if (!canStart) {
      setErr('Exam not available right now');
      return;
    }
    if (!fsOk || !cameraOk) {
      setErr('Complete fullscreen and camera checks to continue');
      return;
    }
    try {
      await startMut.mutateAsync();
      navigate(`/app/tests/${testId}/exam`, { replace: true });
    } catch (e) {
      setErr(e.message || 'Unable to start');
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(`/app/tests/${testId}/instructions`)}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-navy-900 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Instructions
        </button>
        <h1 className="font-heading text-2xl font-bold text-navy-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          Security Check
        </h1>
        <p className="mt-2 text-gray-600">Complete these security steps before starting the exam.</p>
      </div>

      {/* Security Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Fullscreen Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-2xl shadow-card p-6"
        >
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              fsOk ? 'bg-green-100' : 'bg-blue-50'
            }`}>
              <Monitor className={`w-6 h-6 ${fsOk ? 'text-green-600' : 'text-primary-light'}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-navy-900">Fullscreen Mode</h3>
              <p className="text-sm text-gray-500 mt-1">Required during the entire exam</p>
              
              <div className="mt-4 flex items-center justify-between">
                <div className={`text-sm font-medium ${fsOk ? 'text-green-600' : 'text-gray-500'}`}>
                  {fsOk ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Enabled
                    </span>
                  ) : 'Not enabled'}
                </div>
                <button
                  onClick={handleFullscreen}
                  disabled={fsOk}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    fsOk
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-navy-900 text-white hover:bg-navy-800 shadow-md'
                  }`}
                >
                  {fsOk ? 'Done' : 'Enable'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Camera Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-2xl shadow-card p-6"
        >
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
              cameraOk ? 'bg-green-100' : 'bg-blue-50'
            }`}>
              <Camera className={`w-6 h-6 ${cameraOk ? 'text-green-600' : 'text-primary-light'}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-navy-900">Camera Permission</h3>
              <p className="text-sm text-gray-500 mt-1">Used for proctoring verification</p>
              
              <div className="mt-4 flex items-center justify-between">
                <div className={`text-sm font-medium ${cameraOk ? 'text-green-600' : 'text-gray-500'}`}>
                  {cameraOk ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Granted
                    </span>
                  ) : 'Not granted'}
                </div>
                <button
                  onClick={handleCamera}
                  disabled={cameraOk}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    cameraOk
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-navy-900 text-white hover:bg-navy-800 shadow-md'
                  }`}
                >
                  {cameraOk ? 'Done' : 'Allow'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Error Message */}
      {err && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{err}</p>
        </motion.div>
      )}

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl shadow-card p-6"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-navy-900">Ready to Start?</h3>
            <p className="text-sm text-gray-500 mt-1">
              {fsOk && cameraOk
                ? 'All security checks passed. You can now start the exam.'
                : 'Complete all security checks above to continue.'}
            </p>
          </div>
          <button
            onClick={handleContinue}
            disabled={startMut.isPending || !fsOk || !cameraOk}
            className={`flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold transition-all ${
              startMut.isPending || !fsOk || !cameraOk
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-navy-900 to-navy-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5'
            }`}
          >
            {startMut.isPending ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Starting…</>
            ) : (
              <><PlayCircle className="w-5 h-5" /> Start Exam</>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
