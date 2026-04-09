import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trophy, CheckCircle, XCircle, Clock, Users, FileText, Medal, Target } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { attemptsApi } from '../services/attemptsApi.js';

// Tab Button Component
function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
        active
          ? 'bg-navy-900 text-white shadow-lg shadow-navy-900/25'
          : 'text-gray-600 hover:bg-gray-100 hover:text-navy-900'
      }}`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

// Leaderboard Item Component
function LeaderboardItem({ rank, name, score, maxScore, isCurrentUser, userId }) {
  const getRankIcon = () => {
    if (rank === 1) return <Medal className="w-5 h-5 text-amber-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-orange-400" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">{rank}</span>;
  };

  const getRankStyle = () => {
    if (rank === 1) return 'bg-amber-50 border-amber-200';
    if (rank === 2) return 'bg-gray-50 border-gray-200';
    if (rank === 3) return 'bg-orange-50 border-orange-200';
    if (isCurrentUser) return 'bg-blue-50 border-blue-200';
    return 'bg-white border-gray-100';
  };

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border ${getRankStyle()} ${isCurrentUser ? 'ring-2 ring-primary-light/30' : ''}`}>
      <div className="flex-shrink-0">{getRankIcon()}</div>
      <div className="flex-1">
        <p className={`font-semibold ${isCurrentUser ? 'text-navy-900' : 'text-gray-900'}`}>
          {name} {isCurrentUser && <span className="text-xs font-normal text-primary-light">(You)</span>}
        </p>
      </div>
      <div className="text-right">
        <p className="font-bold text-navy-900">{score}/{maxScore}</p>
        <p className="text-xs text-gray-500">{Math.round((score / maxScore) * 100)}%</p>
      </div>
    </div>
  );
}

export default function ReviewPage() {
  const { testId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('answers');

  const { data, isLoading, error } = useQuery({
    queryKey: ['review', testId],
    queryFn: () => attemptsApi.review(token, testId),
  });

  // Fetch real leaderboard data immediately (not just when tab is active)
  const { data: leaderboardResponse, isLoading: leaderboardLoading, error: leaderboardError } = useQuery({
    queryKey: ['leaderboard', testId],
    queryFn: () => attemptsApi.leaderboard(token, testId),
  });

  // Extract leaderboard array from response
  // API returns: { items: [{ rank, score, maxScore, user: { id/_id, name } }] }
  const leaderboardData = useMemo(() => {
    if (!leaderboardResponse?.items) return [];
    return leaderboardResponse.items.map(item => ({
      rank: item.rank,
      name: item.user?.name || 'Unknown',
      score: item.score,
      maxScore: item.maxScore,
      userId: item.user?.id || item.user?._id,
    }));
  }, [leaderboardResponse]);

  const answersByQ = useMemo(() => {
    const map = new Map();
    for (const a of data?.attempt?.answers || []) map.set(a.questionId, a);
    return map;
  }, [data]);

  const correctByQ = useMemo(() => {
    const map = new Map();
    for (const c of data?.correct || []) map.set(c.questionId, c);
    return map;
  }, [data]);


  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 bg-gray-200 rounded-2xl animate-pulse" />
        <div className="flex gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-12 w-32 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-48 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
        <h3 className="font-semibold text-red-900 mb-2">Unable to load review</h3>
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

  const test = data.test;
  const attempt = data.attempt;
  
  // Debug logging to see what data we have
  console.log('Attempt data:', attempt);
  console.log('Answers:', attempt.answers);
  
  // Count correct answers by comparing selectedOptionId with correctOptionId
  // Don't rely on isCorrect flag from backend as it may be unreliable
  const totalQuestions = test.questions?.length || 0;
  let correctCount = 0;
  for (const q of test.questions || []) {
    const a = answersByQ.get(q.id);
    const c = correctByQ.get(q.id);
    if (a?.selectedOptionId && c?.correctOptionId) {
      if (a.selectedOptionId === c.correctOptionId) {
        correctCount++;
      }
    }
  }
  const incorrectCount = totalQuestions - correctCount;
  
  // Get time taken - try multiple possible field names from API
  const timeTakenSeconds = attempt.timeTakenSeconds || attempt.durationSeconds || attempt.timeTaken || 0;
  const timeTakenMinutes = Math.floor(timeTakenSeconds / 60);
  const timeTakenRemainingSeconds = Math.round(timeTakenSeconds % 60);
  const timeTakenDisplay = timeTakenMinutes > 0 
    ? `${timeTakenMinutes}m ${timeTakenRemainingSeconds}s`
    : `${timeTakenRemainingSeconds}s`;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-4">
            <button
              onClick={() => navigate('/app', { state: { activeTab: 'completed' } })}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="font-heading text-2xl font-bold text-navy-900">{test.title}</h1>
              <p className="text-sm text-gray-500 mt-1">Review your answers and see how you rank</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-green-50 rounded-xl text-center">
              <p className="text-2xl font-bold text-green-700">{attempt.score}</p>
              <p className="text-xs text-green-600">Your Score</p>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-navy-900">{correctCount}</p>
              <p className="text-xs text-gray-500">Correct</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-navy-900">{incorrectCount}</p>
              <p className="text-xs text-gray-500">Incorrect</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary-light" />
            </div>
            <div>
              <p className="text-lg font-bold text-navy-900">{timeTakenDisplay}</p>
              <p className="text-xs text-gray-500">Time Taken</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-navy-900">
                #{leaderboardData?.find(u => u.userId === user?.id || u.userId === user?._id)?.rank || '-'}
              </p>
              <p className="text-xs text-gray-500">Your Rank</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-3">
        <TabButton
          active={activeTab === 'answers'}
          onClick={() => setActiveTab('answers')}
          icon={FileText}
          label="Your Answers"
        />
        <TabButton
          active={activeTab === 'leaderboard'}
          onClick={() => setActiveTab('leaderboard')}
          icon={Trophy}
          label="Leaderboard"
        />
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'answers' ? (
          <motion.div
            key="answers"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {test.questions.map((q, idx) => {
              const a = answersByQ.get(q.id);
              const c = correctByQ.get(q.id);
              // Check if answer is correct by comparing selected option with correct option
              const isCorrect = a?.selectedOptionId && c?.correctOptionId 
                ? a.selectedOptionId === c.correctOptionId 
                : a?.isCorrect;

              return (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(0.25, idx * 0.05) }}
                  className="bg-white rounded-2xl shadow-card p-6"
                >
                  {/* Question Header */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm font-bold">
                        {idx + 1}
                      </span>
                      <p className="font-semibold text-navy-900">{q.prompt}</p>
                    </div>
                    <div className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold ${
                      isCorrect
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </div>
                  </div>

                  {/* Options */}
                  <div className="ml-11 space-y-2">
                    {q.options.map((opt) => {
                      const isCorrectOpt = opt.id === c?.correctOptionId;
                      const isSelectedOpt = opt.id === a?.selectedOptionId;

                      let optionClass = 'border-gray-200 bg-white text-gray-700';
                      if (isCorrectOpt) {
                        optionClass = 'border-green-500 bg-green-50 text-green-800';
                      } else if (isSelectedOpt && !isCorrectOpt) {
                        optionClass = 'border-red-500 bg-red-50 text-red-800';
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`flex items-center gap-3 p-3 rounded-xl border ${optionClass}`}
                        >
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            isCorrectOpt
                              ? 'border-green-500 bg-green-500'
                              : isSelectedOpt
                              ? 'border-red-500 bg-red-500'
                              : 'border-gray-300'
                          }`}>
                            {isCorrectOpt && <CheckCircle className="w-3 h-3 text-white" />}
                            {isSelectedOpt && !isCorrectOpt && <XCircle className="w-3 h-3 text-white" />}
                          </div>
                          <span className="text-sm font-medium">{opt.text}</span>
                          {isCorrectOpt && (
                            <span className="ml-auto text-xs font-semibold text-green-600">Correct Answer</span>
                          )}
                          {isSelectedOpt && !isCorrectOpt && (
                            <span className="ml-auto text-xs font-semibold text-red-600">Your Answer</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {c?.explanation && (
                    <div className="ml-11 mt-4 p-4 bg-blue-50 rounded-xl">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold text-primary-light">Explanation: </span>
                        {c.explanation}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Leaderboard Header */}
            <div className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Trophy className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="font-heading text-xl font-bold text-navy-900">Test Leaderboard</h2>
                  <p className="text-sm text-gray-500">See how you compare with other participants</p>
                </div>
              </div>

              {/* Podium for Top 3 */}
              <div className="flex items-end justify-center gap-4 mb-8">
                {/* Sort leaderboard data by rank to ensure correct podium order */}
                {[...leaderboardData]?.slice(0, 3).sort((a, b) => a.rank - b.rank).map((item) => {
                  const getHeight = (rank) => {
                    if (rank === 1) return 'h-32';
                    if (rank === 2) return 'h-24';
                    return 'h-20';
                  };
                  const getColor = (rank) => {
                    if (rank === 1) return 'bg-amber-400 text-white';
                    if (rank === 2) return 'bg-gray-300 text-gray-700';
                    return 'bg-orange-400 text-white';
                  };
                  const getPositionLabel = (rank) => {
                    if (rank === 1) return '1st';
                    if (rank === 2) return '2nd';
                    return '3rd';
                  };

                  return (
                    <div key={item.rank} className="flex flex-col items-center">
                      <div className={`w-20 ${getHeight(item.rank)} ${getColor(item.rank)} rounded-t-xl flex flex-col items-center justify-end pb-2 shadow-lg`}>
                        <span className="text-2xl font-bold">{getPositionLabel(item.rank)}</span>
                        <span className="text-xs font-medium">{item.score} pts</span>
                      </div>
                      <div className="mt-2 text-center">
                        <p className="text-sm font-semibold text-gray-900 truncate max-w-[80px]">{item.name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Full List */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-700 mb-4">All Participants</h3>
                {leaderboardLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : leaderboardError ? (
                  <div className="text-center py-8">
                    <p className="text-red-500">Failed to load leaderboard</p>
                    <p className="text-sm text-gray-500 mt-1">{leaderboardError.message}</p>
                  </div>
                ) : leaderboardData?.length > 0 ? (
                  leaderboardData.map((item) => (
                    <LeaderboardItem
                      key={item.rank}
                      rank={item.rank}
                      name={item.name}
                      score={item.score}
                      maxScore={item.maxScore}
                      isCurrentUser={item.userId === user?.id || item.userId === user?._id}
                    />
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No leaderboard data available</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
