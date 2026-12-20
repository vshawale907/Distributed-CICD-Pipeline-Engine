const express = require('express');
const router = express.Router();
const db = require('../db');
const { DEMO_EMAIL } = require('../../db/seed-demo');

const DEMO_REPO_PREFIX = 'https://github.com/demo/%';

router.get('/', async (req, res) => {
  try {
    const { pipelineId, limit = 20, offset = 0 } = req.query;
    const isDemoUser = req.user?.email === DEMO_EMAIL;
    let query = `
      SELECT r.*, p.repo_name, p.branch
      FROM runs r JOIN pipelines p ON r.pipeline_id = p.id
    `;
    const conditions = [];
    const params = [];

    if (isDemoUser) {
      params.push(DEMO_REPO_PREFIX);
      conditions.push(`p.repo_url LIKE $${params.length}`);
    }

    if (pipelineId) {
      params.push(pipelineId);
      conditions.push(`r.pipeline_id = $${params.length}`);
    }

    if (conditions.length) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY r.triggered_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const isDemoUser = req.user?.email === DEMO_EMAIL;
    const run = isDemoUser
      ? await db.query(`
          SELECT r.*, p.repo_name FROM runs r
          JOIN pipelines p ON r.pipeline_id = p.id
          WHERE r.id = $1 AND p.repo_url LIKE $2
        `, [req.params.id, DEMO_REPO_PREFIX])
      : await db.query(`
          SELECT r.*, p.repo_name FROM runs r
          JOIN pipelines p ON r.pipeline_id = p.id
          WHERE r.id = $1
        `, [req.params.id]);

    if (!run.rows.length) return res.status(404).json({ error: 'Not found' });

    const steps = await db.query(
      `SELECT * FROM steps WHERE run_id = $1 ORDER BY id`,
      [req.params.id]
    );

    res.json({ ...run.rows[0], steps: steps.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/logs', async (req, res) => {
  try {
    const isDemoUser = req.user?.email === DEMO_EMAIL;
    const result = isDemoUser
      ? await db.query(`
          SELECT l.line, l.logged_at
          FROM logs l
          JOIN runs r ON l.run_id = r.id
          JOIN pipelines p ON r.pipeline_id = p.id
          WHERE l.run_id = $1 AND p.repo_url LIKE $2
          ORDER BY l.id
        `, [req.params.id, DEMO_REPO_PREFIX])
      : await db.query(
          `SELECT line, logged_at FROM logs WHERE run_id = $1 ORDER BY id`,
          [req.params.id]
        );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
