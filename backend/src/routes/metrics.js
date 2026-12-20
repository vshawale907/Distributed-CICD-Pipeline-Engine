const express = require('express');
const router = express.Router();
const db = require('../db');
const { DEMO_EMAIL } = require('../../db/seed-demo');

const DEMO_REPO_PREFIX = 'https://github.com/demo/%';

router.get('/', async (req, res) => {
  try {
    const isDemoUser = req.user?.email === DEMO_EMAIL;
    const params = isDemoUser ? [DEMO_REPO_PREFIX] : [];
    const runJoin = isDemoUser ? 'JOIN pipelines p ON r.pipeline_id = p.id' : '';
    const runFilter = isDemoUser ? 'WHERE p.repo_url LIKE $1' : '';
    const runAndFilter = isDemoUser ? 'AND p.repo_url LIKE $1' : '';
    const runsPerDayJoin = isDemoUser
      ? `LEFT JOIN (
           SELECT r.* FROM runs r
           JOIN pipelines p ON r.pipeline_id = p.id
           WHERE p.repo_url LIKE $1
         ) r ON r.triggered_at::date = d.date`
      : `LEFT JOIN runs r ON r.triggered_at::date = d.date`;
    const pipelineFilter = isDemoUser ? 'WHERE p.repo_url LIKE $1' : '';

    const summaryRes = await db.query(`
      SELECT 
        COUNT(*) as "totalRuns",
        COUNT(*) FILTER (WHERE r.status = 'success') as "successCount",
        COUNT(*) FILTER (WHERE r.status = 'failed') as "failedCount",
        COUNT(*) FILTER (WHERE r.status IN ('pending', 'running')) as "pendingCount",
        ROUND((COUNT(*) FILTER (WHERE r.status = 'success')::numeric / NULLIF(COUNT(*) FILTER (WHERE r.status IN ('success', 'failed')), 0)) * 100, 1) as "successRate",
        COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (r.completed_at - r.triggered_at)))), 0) as "avgDurationSeconds"
      FROM runs r
      ${runJoin}
      ${runFilter}
    `, params);

    const runsPerDayRes = await db.query(`
      WITH dates AS (
        SELECT generate_series(
          CURRENT_DATE - INTERVAL '29 days',
          CURRENT_DATE,
          '1 day'::interval
        )::date AS date
      )
      SELECT 
        TO_CHAR(d.date, 'YYYY-MM-DD') as date,
        COUNT(r.id)::int as total,
        COUNT(r.id) FILTER (WHERE r.status = 'success')::int as success,
        COUNT(r.id) FILTER (WHERE r.status = 'failed')::int as failed
      FROM dates d
      ${runsPerDayJoin}
      GROUP BY d.date
      ORDER BY d.date ASC
    `, params);

    const durationTrendRes = await db.query(`
      SELECT 
        TO_CHAR(r.triggered_at::date, 'YYYY-MM-DD') as date,
        ROUND(AVG(EXTRACT(EPOCH FROM (r.completed_at - r.triggered_at))))::int as "avgSeconds"
      FROM runs r
      ${runJoin}
      WHERE r.status IN ('success', 'failed')
        AND r.triggered_at >= CURRENT_DATE - INTERVAL '30 days'
        ${runAndFilter}
      GROUP BY r.triggered_at::date
      ORDER BY r.triggered_at::date ASC
    `, params);

    const topPipelinesRes = await db.query(`
      SELECT 
        p.id as "pipelineId",
        p.repo_name as "repoName",
        p.repo_url as "repoUrl",
        p.branch,
        COUNT(r.id)::int as "totalRuns",
        COUNT(r.id) FILTER (WHERE r.status IN ('success', 'failed'))::int as "completedRuns",
        ROUND((COUNT(r.id) FILTER (WHERE r.status = 'success')::numeric / NULLIF(COUNT(r.id) FILTER (WHERE r.status IN ('success', 'failed')), 0)) * 100, 1) as "successRate"
      FROM pipelines p
      LEFT JOIN runs r ON r.pipeline_id = p.id
      ${pipelineFilter}
      GROUP BY p.id, p.repo_name, p.repo_url, p.branch
      ORDER BY "totalRuns" DESC
      LIMIT 5
    `, params);

    const rawSummaryRate = summaryRes.rows[0].successRate;

    res.json({
      summary: {
        totalRuns: parseInt(summaryRes.rows[0].totalRuns || 0),
        successCount: parseInt(summaryRes.rows[0].successCount || 0),
        failedCount: parseInt(summaryRes.rows[0].failedCount || 0),
        pendingCount: parseInt(summaryRes.rows[0].pendingCount || 0),
        successRate: rawSummaryRate === null ? null : parseFloat(rawSummaryRate),
        avgDurationSeconds: parseInt(summaryRes.rows[0].avgDurationSeconds || 0),
      },
      runsPerDay: runsPerDayRes.rows,
      durationTrend: durationTrendRes.rows,
      topPipelines: topPipelinesRes.rows.map((row) => ({
        ...row,
        successRate: row.successRate === null ? null : parseFloat(row.successRate),
      })),
    });

  } catch (err) {
    console.error('Metrics error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
