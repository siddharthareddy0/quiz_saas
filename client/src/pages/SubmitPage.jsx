import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Trophy, ArrowRight, Home, FileText } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { attemptsApi } from '../services/attemptsApi.js';

export default function SubmitPage() {
  const { testId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['leaderboard', testId],
    queryFn: () => attemptsApi.leaderboard(token, testId),
  });

  // Redirect to review page immediately
  navigate(`/app/tests/${testId}/review`, { replace: true });

  return (
    <div className="max-w-3xl mx-auto">
      {/* Submitted Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-2xl shadow-card p-8 mb-6"
      >
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-navy-900 mb-2">Test Submitted!</h1>
          <p className="text-gray-600 mb-6">Your attempt has been recorded successfully.</p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => navigate(`/app/tests/${testId}/review`)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 text-white font-semibold shadow-md hover:bg-navy-800 transition-all"
            >
              <FileText className="w-5 h-5" />
              View Results
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/app')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-all"
            >
              <Home className="w-5 h-5" />
              Back to Dashboard
            </button>
          </div>
        </div>
      </motion.div>

      {/* Leaderboard Card */}
      {data?.leaderboardEnabled ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-2xl shadow-card p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-navy-900">Leaderboard</h2>
              <p className="text-xs text-gray-500">Top performers (live ranking)</p>
            </div>
          </div>

          <div className="space-y-3">
            {(data.items || []).slice(0, 10).map((x) => (
              <div
                key={x.rank}
                className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                  x.rank <= 3 ? 'bg-amber-50 border border-amber-100' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                    x.rank === 1
                      ? 'bg-amber-400 text-white'
                      : x.rank === 2
                      ? 'bg-gray-400 text-white'
                      : x.rank === 3
                      ? 'bg-orange-400 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {x.rank}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{x.user.name}</div>
                    <div className="text-xs text-gray-500">Time: {Math.round(x.timeTakenSeconds / 60)}m</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-navy-900">
                  {x.score}/{x.maxScore}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
