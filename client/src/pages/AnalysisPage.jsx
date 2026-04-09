import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useAuth } from '../context/AuthContext.jsx';
import { analysisApi } from '../services/analysisApi.js';
import Card from '../components/ui/Card.jsx';

// Generate calendar grid for last 12 months
function generateCalendarGrid() {
  const today = new Date();
  const weeks = [];
  const days = ['Mon', 'Wed', 'Fri'];
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 365);

  for (let i = 0; i < 53; i++) {
    const week = [];
    for (let j = 0; j < 7; j++) {
      const dayDate = new Date(startDate);
      dayDate.setDate(startDate.getDate() + (i * 7) + j);
      week.push(dayDate);
    }
    weeks.push(week);
  }

  const months = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currMonth = today.getMonth();
  const currYear = today.getFullYear();

  for (let i = 11; i >= 0; i--) {
    let monthIdx = currMonth - i;
    let year = currYear;
    if (monthIdx < 0) {
      monthIdx += 12;
      year--;
    }
    months.push({ label: monthNames[monthIdx], year });
  }

  return { weeks: weeks.slice(-53), days, months };
}

function ContributionCalendar({ attempts }) {
  const { weeks, days } = generateCalendarGrid();

  // Create map of date -> rank for quick lookup
  const attemptsByDate = new Map();
  attempts?.forEach(attempt => {
    if (attempt.submittedAt) {
      const date = new Date(attempt.submittedAt).toDateString();
      attemptsByDate.set(date, attempt.rank);
    }
  });

  const getCellColor = (date) => {
    const dateStr = date.toDateString();
    const rank = attemptsByDate.get(dateStr);

    if (!rank) return 'bg-slate-100';

    // Top 3 = gold colors, otherwise green
    if (rank === 1) return 'bg-yellow-400';
    if (rank === 2) return 'bg-yellow-300';
    if (rank === 3) return 'bg-yellow-200';
    return 'bg-green-500';
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Month labels */}
        <div className="flex ml-8 mb-2">
          {generateCalendarGrid().months.map((m, i) => (
            <div key={i} className="flex-1 text-xs text-slate-500 text-left">
              {m.label}
            </div>
          ))}
        </div>

        <div className="flex">
          {/* Day labels */}
          <div className="flex flex-col gap-1 mr-2 w-8">
            {days.map(day => (
              <div key={day} className="h-4 text-xs text-slate-500 leading-4">{day}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="flex gap-1">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1">
                {week.map((date, dayIdx) => (
                  <div
                    key={dayIdx}
                    className={`w-4 h-4 rounded-sm ${getCellColor(date)} hover:ring-2 hover:ring-slate-400 cursor-pointer transition-all`}
                    title={date.toDateString()}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 text-xs text-slate-500">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 rounded-sm bg-slate-100" />
            <div className="w-4 h-4 rounded-sm bg-green-500" />
            <div className="w-4 h-4 rounded-sm bg-yellow-200" />
            <div className="w-4 h-4 rounded-sm bg-yellow-300" />
            <div className="w-4 h-4 rounded-sm bg-yellow-400" />
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['analysis'],
    queryFn: () => analysisApi.me(token),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-[100px] animate-pulse bg-white/60" />
          ))}
        </div>
        <Card className="h-[360px] animate-pulse bg-white/60" />
        <Card className="h-[200px] animate-pulse bg-white/60" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-sm font-semibold text-navy-900">Failed to load analysis</div>
        <div className="mt-1 text-sm text-slate-600">{error.message}</div>
      </Card>
    );
  }

  const stats = data?.stats || {};
  const attempts = data?.attempts || [];
  const trend = (data?.trend || []).map((t, i) => ({
    name: t.label.length > 10 ? `Test ${i + 1}` : t.label,
    accuracy: t.accuracy,
    score: t.score,
  }));

  const statCards = [
    { label: 'Total Tests', value: stats.totalTests || 0, color: 'bg-navy-900' },
    { label: 'Attempted', value: stats.attemptedCount || 0, color: 'bg-green-600' },
    { label: 'Not Attempted', value: stats.notAttemptedCount || 0, color: 'bg-slate-500' },
    { label: 'Avg Accuracy', value: `${stats.avgAccuracy || 0}%`, color: 'bg-blue-500' },
  ];

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((x, idx) => (
          <motion.div key={x.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: idx * 0.05 }}>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${x.color} flex items-center justify-center`}>
                  <span className="text-white text-lg font-bold">
                    {x.label === 'Avg Accuracy' ? '%' : x.label[0]}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">{x.label}</div>
                  <div className="text-2xl font-extrabold text-navy-900">{x.value}</div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Accuracy Trend Graph */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-extrabold text-navy-900">Accuracy Trend</div>
              <div className="text-xs text-slate-500">Score overview across all test attempts</div>
            </div>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ left: 10, right: 10, top: 10, bottom: 10 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`${value}%`, 'Accuracy']}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#0A1F44"
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#0A1F44' }}
                  activeDot={{ r: 6, fill: '#4DA6FF' }}
                  isAnimationActive
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      {/* GitHub-style Contribution Calendar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="p-6">
          <div className="mb-4">
            <div className="text-sm font-extrabold text-navy-900">Activity Calendar</div>
            <div className="text-xs text-slate-500">Your test attempts over the last year</div>
          </div>
          <ContributionCalendar attempts={attempts} />
        </Card>
      </motion.div>
    </div>
  );
}
