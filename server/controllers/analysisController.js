import Attempt from '../models/Attempt.js';
import Test from '../models/Test.js';

export async function userAnalysis(req, res, next) {
  try {
    // Get all attempts for the user
    const attempts = await Attempt.find({ userId: req.user._id, submittedAt: { $ne: null } })
      .sort({ submittedAt: -1 })
      .select('testId score maxScore submittedAt');

    // Get all available tests (active and ended)
    const allTests = await Test.find({}).select('title status');
    const totalTests = allTests.length;

    const testIds = attempts.map((a) => a.testId.toString());
    const testTitleById = new Map(allTests.map((t) => [t._id.toString(), t.title]));

    // Get leaderboard for each test to determine rank
    const attemptsWithRank = await Promise.all(
      attempts.map(async (attempt) => {
        // Get all attempts for this test sorted by score desc
        const testAttempts = await Attempt.find({ testId: attempt.testId, submittedAt: { $ne: null } })
          .sort({ score: -1, submittedAt: 1 })
          .select('userId score');

        // Find rank (1-indexed)
        const rank = testAttempts.findIndex(a => a.userId.toString() === req.user._id.toString()) + 1;

        return {
          testId: attempt.testId,
          label: testTitleById.get(attempt.testId.toString()) || 'Test',
          score: attempt.score,
          maxScore: attempt.maxScore,
          accuracy: attempt.maxScore ? Math.round((attempt.score / attempt.maxScore) * 100) : 0,
          submittedAt: attempt.submittedAt,
          rank: rank || null,
        };
      })
    );

    const attemptedCount = attempts.length;
    const notAttemptedCount = totalTests - attemptedCount;
    const avgAccuracy =
      attemptedCount === 0
        ? 0
        : Math.round(attemptsWithRank.reduce((acc, t) => acc + t.accuracy, 0) / attemptedCount);

    // Trend in chronological order (oldest first)
    const trend = [...attemptsWithRank].reverse();

    res.json({
      stats: {
        totalTests,
        attemptedCount,
        notAttemptedCount,
        avgAccuracy,
      },
      trend,
      attempts: attemptsWithRank,
    });
  } catch (e) {
    next(e);
  }
}
