import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { Clock, Calendar, ArrowRight, Trophy, Eye, PlayCircle, FileText, X, CheckCircle, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

import { useAuth } from '../context/AuthContext.jsx';
import { testsApi } from '../services/testsApi.js';

// Format date helper
function fmtDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function formatTimeSlot(startAt, durationMinutes) {
  const start = new Date(startAt);
  const end = new Date(start.getTime() + durationMinutes * 60000);
  return `${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

// Tab Button Component
function TabButton({ active, onClick, children, count }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-6 py-3 text-sm font-semibold transition-all duration-300 rounded-xl ${
        active
          ? 'bg-navy-900 text-white shadow-lg shadow-navy-900/25'
          : 'text-gray-600 hover:bg-gray-100 hover:text-navy-900'
      }`}
    >
      <span className="flex items-center gap-2">
        {children}
        {count > 0 && (
          <span className={`ml-1 px-2 py-0.5 text-xs rounded-full ${active ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
            {count}
          </span>
        )}
      </span>
    </button>
  );
}

// Test Card Component
function TestCard({ test, onViewDetails, onViewResults, disabled = false, variant = 'assigned' }) {
  const isCompleted = variant === 'completed';
  const isNotAttempted = variant === 'notAttempted';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative bg-white rounded-2xl border border-gray-100 p-6 transition-all duration-300 ${
        disabled
          ? 'opacity-60 cursor-not-allowed'
          : 'shadow-card hover:shadow-card-hover hover:-translate-y-1 cursor-pointer'
      }`}
      onClick={() => {
        if (disabled) return;
        if (isCompleted) {
          onViewResults(test);
        } else if (!isNotAttempted) {
          // For assigned tests, navigate directly to instructions
          window.location.href = `/app/tests/${test.id}/instructions`;
        } else {
          onViewDetails(test);
        }
      }}
    >
      {/* Status Badge */}
      <div className="flex items-start justify-between mb-4">
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
          isCompleted
            ? 'bg-green-100 text-green-700'
            : isNotAttempted
            ? 'bg-gray-100 text-gray-600'
            : 'bg-blue-100 text-blue-700'
        }`}>
          {isCompleted ? 'Completed' : isNotAttempted ? 'Not Available' : 'Assigned'}
        </div>
        {test.top5 && (
          <div className="flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold">
            <Trophy className="w-3 h-3" />
            Top 5
          </div>
        )}
      </div>

      {/* Test Title */}
      <h3 className="font-heading text-lg font-bold text-gray-900 mb-2 line-clamp-2">
        {test.title}
      </h3>
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">{test.description || 'Scheduled assessment'}</p>

      {/* Test Details */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4 text-primary-light" />
          <span>{formatTimeSlot(test.startAt, test.durationMinutes)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4 text-primary-light" />
          <span>{test.durationMinutes} minutes</span>
        </div>
      </div>

      {/* Score for completed tests */}
      {isCompleted && (
        <div className="mb-4 p-3 bg-green-50 rounded-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-green-800">Your Score</span>
            <span className="text-lg font-bold text-green-700">{test.score}/{test.maxScore}</span>
          </div>
          {test.myRank && (
            <div className="mt-1 text-xs text-green-600">Rank #{test.myRank}</div>
          )}
        </div>
      )}

      {/* Action Button */}
      <button
        disabled={disabled}
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
          disabled
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : isCompleted
            ? 'bg-navy-900 text-white hover:bg-navy-800 shadow-md hover:shadow-lg'
            : 'bg-navy-900 text-white hover:bg-navy-800 shadow-md hover:shadow-lg'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;
          if (isCompleted) {
            onViewResults(test);
          } else if (!isNotAttempted) {
            // For assigned tests, navigate directly to instructions
            window.location.href = `/app/tests/${test.id}/instructions`;
          }
        }}
      >
        {isCompleted ? (
          <><FileText className="w-4 h-4" /> View Results</>
        ) : isNotAttempted ? (
          <><AlertCircle className="w-4 h-4" /> Not Available</>
        ) : (
          <><PlayCircle className="w-4 h-4" /> View Details</>
        )}
      </button>
    </motion.div>
  );
}

// Test Details Modal
function TestModal({ test, isOpen, onClose, onStart }) {
  if (!isOpen || !test) return null;

  const isCompleted = test.attempted;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-xl font-bold text-navy-900">{test.title}</h2>
                  <p className="text-sm text-gray-500">{isCompleted ? 'Review your performance' : 'Test Details & Instructions'}</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Test Info Grid */}
                <div className="grid grid-cols-2 gap-4">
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
                    <p className="text-lg font-bold text-navy-900">{fmtDateTime(test.startAt)}</p>
                  </div>
                </div>

                {isCompleted ? (
                  // Completed Test View
                  <>
                    <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-green-900">Test Completed!</h3>
                          <p className="text-sm text-green-700">You did great! Here are your results.</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-700">{test.score}</p>
                          <p className="text-xs text-green-600">Your Score</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-700">{test.maxScore}</p>
                          <p className="text-xs text-green-600">Max Score</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-green-700">{test.myRank ? `#${test.myRank}` : '-'}</p>
                          <p className="text-xs text-green-600">Your Rank</p>
                        </div>
                      </div>
                    </div>

                    {test.top5 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
                        <Trophy className="w-8 h-8 text-amber-500" />
                        <div>
                          <p className="font-semibold text-amber-900">Congratulations! 🎉</p>
                          <p className="text-sm text-amber-700">You ranked in the Top 5 performers!</p>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => onStart(test)}
                      className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-navy-900 text-white font-semibold hover:bg-navy-800 transition-colors"
                    >
                      <FileText className="w-5 h-5" />
                      Review Answers
                    </button>
                  </>
                ) : (
                  // Assigned Test View
                  <>
                    {/* Instructions */}
                    <div>
                      <h3 className="font-semibold text-navy-900 mb-3 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary-light" />
                        Instructions & Rules
                      </h3>
                      <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5" />
                          <p className="text-sm text-gray-700">No tab switching allowed. The test will auto-submit if you leave the page.</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <Clock className="w-4 h-4 text-primary-light mt-0.5" />
                          <p className="text-sm text-gray-700">Timer runs continuously. Submit before time runs out.</p>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                          <p className="text-sm text-gray-700">Each question has only one correct answer.</p>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    {test.description && (
                      <div>
                        <h3 className="font-semibold text-navy-900 mb-2">About this Test</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">{test.description}</p>
                      </div>
                    )}

                    {/* Start Button */}
                    <button
                      onClick={() => onStart(test)}
                      className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-gradient-to-r from-navy-900 to-navy-700 text-white font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <PlayCircle className="w-5 h-5" />
                      Start Test
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Empty State Component
function EmptyState({ icon: Icon, title, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="col-span-full flex flex-col items-center justify-center py-16 px-4"
    >
      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="font-heading text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-md">{description}</p>
    </motion.div>
  );
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('assigned');
  const [selectedTest, setSelectedTest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState({ assigned: 1, completed: 1, notAttempted: 1 });
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const ITEMS_PER_PAGE = 12;

  // Read active tab from navigation state when returning from other pages
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      // Clear the state to prevent it from persisting on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  // Reset to page 1 when tab changes
  useEffect(() => {
    setCurrentPage(prev => ({ ...prev, [activeTab]: 1 }));
  }, [activeTab]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['tests'],
    queryFn: () => testsApi.list(token),
  });

  const tests = useMemo(() => {
    const allTests = data?.tests || [];
    return {
      assigned: allTests.filter((t) => t.status !== 'ended' && !t.attempted),
      completed: allTests
        .filter((t) => t.attempted)
        .sort((a, b) => new Date(b.attemptedAt || b.updatedAt || 0) - new Date(a.attemptedAt || a.updatedAt || 0)),
      notAttempted: allTests.filter((t) => t.status === 'ended' && !t.attempted),
    };
  }, [data]);

  const handleViewDetails = (test) => {
    setSelectedTest(test);
    setIsModalOpen(true);
  };

  const handleViewResults = (test) => {
    navigate(`/app/tests/${test.id}/review`);
  };

  const handleStartTest = (test) => {
    if (test.attempted) {
      navigate(`/app/tests/${test.id}/review`);
    } else {
      navigate(`/app/tests/${test.id}/instructions`);
    }
    setIsModalOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 w-32 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
        <h3 className="font-semibold text-red-900 mb-2">Failed to load tests</h3>
        <p className="text-sm text-red-600">{error.message}</p>
      </div>
    );
  }

  // Pagination logic
  const currentPageNum = currentPage[activeTab];
  const allTestsInTab = tests[activeTab];
  const totalPages = Math.ceil(allTestsInTab.length / ITEMS_PER_PAGE);
  const currentTests = allTestsInTab.slice(
    (currentPageNum - 1) * ITEMS_PER_PAGE,
    currentPageNum * ITEMS_PER_PAGE
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(prev => ({ ...prev, [activeTab]: newPage }));
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-heading text-3xl font-bold text-navy-900">My Tests</h1>
        <p className="mt-1 text-gray-500">Manage your assessments and track your progress</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3 pb-2">
        <TabButton
          active={activeTab === 'assigned'}
          onClick={() => setActiveTab('assigned')}
          count={tests.assigned.length}
        >
          <PlayCircle className="w-4 h-4" />
          Assigned
        </TabButton>
        <TabButton
          active={activeTab === 'completed'}
          onClick={() => setActiveTab('completed')}
          count={tests.completed.length}
        >
          <CheckCircle className="w-4 h-4" />
          Completed
        </TabButton>
        <TabButton
          active={activeTab === 'notAttempted'}
          onClick={() => setActiveTab('notAttempted')}
          count={tests.notAttempted.length}
        >
          <AlertCircle className="w-4 h-4" />
          Not Attempted
        </TabButton>
      </div>

      {/* Content Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {currentTests.length > 0 ? (
            currentTests.map((test) => (
              <TestCard
                key={test.id}
                test={test}
                variant={activeTab}
                disabled={activeTab === 'notAttempted'}
                onViewDetails={activeTab === 'completed' ? handleViewResults : handleViewDetails}
                onViewResults={handleViewResults}
              />
            ))
          ) : (
            <EmptyState
              icon={activeTab === 'assigned' ? PlayCircle : activeTab === 'completed' ? CheckCircle : AlertCircle}
              title={
                activeTab === 'assigned'
                  ? 'No Assigned Tests'
                  : activeTab === 'completed'
                  ? 'No Completed Tests'
                  : 'No Missed Tests'
              }
              description={
                activeTab === 'assigned'
                  ? 'When a test is assigned to you, it will appear here. Check back later!'
                  : activeTab === 'completed'
                  ? 'You haven\'t completed any tests yet. Start with an assigned test!'
                  : 'Great job! You haven\'t missed any tests. Keep it up!'
              }
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-6">
          <button
            onClick={() => handlePageChange(currentPageNum - 1)}
            disabled={currentPageNum === 1}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`w-10 h-10 rounded-lg text-sm font-semibold transition-colors ${
                  page === currentPageNum
                    ? 'bg-navy-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            onClick={() => handlePageChange(currentPageNum + 1)}
            disabled={currentPageNum === totalPages}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Showing X of Y text */}
      {allTestsInTab.length > 0 && (
        <p className="text-center text-sm text-gray-500">
          Showing {((currentPageNum - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPageNum * ITEMS_PER_PAGE, allTestsInTab.length)} of {allTestsInTab.length} tests
        </p>
      )}

      {/* Test Details Modal */}
      <TestModal
        test={selectedTest}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onStart={handleStartTest}
      />
    </div>
  );
}
