const crypto = require('crypto');
const { hashPassword } = require('../src/auth');

const DEMO_EMAIL = 'demo@cicd-engine.dev';

const DEMO_PIPELINES = [
  {
    repo_url: 'https://github.com/demo/cicd-engine-sample.git',
    repo_name: 'demo/cicd-engine-sample',
    branch: 'main',
    runs: [
      {
        commit_sha: 'a8f31c92e4b07d65',
        status: 'pending',
        hoursAgo: 0.5,
        durationSeconds: 0,
        steps: [],
        logs: [],
      },
      {
        commit_sha: 'f4c29a71d8e3015b',
        status: 'success',
        hoursAgo: 4,
        durationSeconds: 38,
        steps: [
          { name: 'Environment Check', command: "node --version && echo 'Node.js ready!'", status: 'success', exit_code: 0 },
          { name: 'Run Tests', command: 'npm test', status: 'success', exit_code: 0 },
          { name: 'Linting', command: 'npm run lint', status: 'success', exit_code: 0 },
          { name: 'Python Script', command: 'python3 --version', status: 'success', exit_code: 0 },
          { name: 'Build Check', command: 'npm run build', status: 'success', exit_code: 0 },
        ],
        logs: [
          '🚀 Pipeline started for commit f4c29a71d8e3015b',
          '📦 Cloning https://github.com/demo/cicd-engine-sample.git (branch: main)...',
          '✅ Repository cloned',
          '📋 Using config from .pipeline.json',
          '📋 Found 3 step(s) to run',
          '▶️ Step: Environment Check  [node:20-alpine]',
          '   Command: node --version && echo \'Node.js ready!\'',
          '  [stdout] v20.11.1',
          '  [stdout] Node.js ready!',
          '✅ "Environment Check" passed',
          '⚡ Starting 3 parallel steps...',
          '▶️ [Run Tests] Step: Run Tests  [node:20-alpine]',
          '▶️ [Linting] Step: Linting  [node:20-alpine]',
          '▶️ [Python Script] Step: Python Script  [python:3.11-alpine]',
          '  [Linting] [stdout] Linting source code...',
          '  [Linting] [stdout] No linting errors found.',
          '✅ [Linting] "Linting" passed',
          '  [Run Tests] [stdout] PASS src/__tests__/auth.test.js',
          '  [Run Tests] [stdout] PASS src/__tests__/webhook.test.js',
          '  [Run Tests] [stdout] PASS src/__tests__/worker.test.js',
          '  [Run Tests] [stdout] All test suites passed!',
          '✅ [Run Tests] "Run Tests" passed',
          '  [Python Script] [stdout] Python 3.11.8',
          '  [Python Script] [stdout] Multi-language support works!',
          '✅ [Python Script] "Python Script" passed',
          '▶️ Step: Build Check  [node:20-alpine]',
          '   Command: npm run build',
          '  [stdout] Building application...',
          '  [stdout] Build complete!',
          '✅ "Build Check" passed',
          '🎉 Pipeline PASSED',
        ],
      },
      {
        commit_sha: '91b4e220c7f51a03',
        status: 'failed',
        hoursAgo: 28,
        durationSeconds: 26,
        steps: [
          { name: 'Environment Check', command: 'node --version', status: 'success', exit_code: 0 },
          { name: 'Run Tests', command: 'npm test', status: 'failed', exit_code: 1 },
        ],
        logs: [
          '🚀 Pipeline started for commit 91b4e220c7f51a03',
          '📦 Cloning https://github.com/demo/cicd-engine-sample.git (branch: main)...',
          '✅ Repository cloned',
          '📋 Using config from .pipeline.json',
          '📋 Found 3 step(s) to run',
          '▶️ Step: Environment Check  [node:20-alpine]',
          '  [stdout] v20.11.1',
          '✅ "Environment Check" passed',
          '▶️ Step: Run Tests  [node:20-alpine]',
          '   Command: npm test',
          '  [stdout] RUNS src/__tests__/webhook.test.js',
          '  [stderr] FAIL src/__tests__/webhook.test.js',
          '  [stderr]   ● verifySignature › wrong secret returns false',
          '  [stderr]     Expected: false, Received: true',
          '❌ "Run Tests" failed (exit code: 1)',
          '💥 Pipeline FAILED',
        ],
      },
      { commit_sha: '7c12d84a901e4b2f', status: 'success', hoursAgo: 52, durationSeconds: 34 },
      { commit_sha: '5e80ab312c74f90d', status: 'success', hoursAgo: 98, durationSeconds: 41 },
      { commit_sha: '3b419e60fd2a8c17', status: 'success', hoursAgo: 170, durationSeconds: 36 },
      { commit_sha: '1d9a72bc034ef518', status: 'failed', hoursAgo: 264, durationSeconds: 19 },
      { commit_sha: 'c450e17b829d3f6a', status: 'success', hoursAgo: 384, durationSeconds: 45 },
      { commit_sha: 'b2914c6e710a5d33', status: 'success', hoursAgo: 528, durationSeconds: 39 },
    ],
  },
  {
    repo_url: 'https://github.com/demo/node-api-sample.git',
    repo_name: 'demo/node-api-sample',
    branch: 'main',
    runs: [
      {
        commit_sha: 'd3e71b40f6a829c1',
        status: 'success',
        hoursAgo: 12,
        durationSeconds: 47,
        steps: [
          { name: 'Install Dependencies', command: 'npm ci', status: 'success', exit_code: 0 },
          { name: 'Unit Tests', command: 'npm test', status: 'success', exit_code: 0 },
        ],
        logs: [
          '🚀 Pipeline started for commit d3e71b40f6a829c1',
          '📦 Cloning https://github.com/demo/node-api-sample.git (branch: main)...',
          '✅ Repository cloned',
          '📋 Using config from .pipeline.yml',
          '📋 Found 2 step(s) to run',
          '▶️ Step: Install Dependencies  [node:20-alpine]',
          '  [stdout] added 142 packages in 9s',
          '✅ "Install Dependencies" passed',
          '▶️ Step: Unit Tests  [node:20-alpine]',
          '  [stdout] Test Suites: 4 passed, 4 total',
          '  [stdout] Tests:       21 passed, 21 total',
          '✅ "Unit Tests" passed',
          '🎉 Pipeline PASSED',
        ],
      },
      { commit_sha: 'e9a04c52b17f3d86', status: 'success', hoursAgo: 74, durationSeconds: 44 },
      { commit_sha: '6f28d903c4e17b55', status: 'failed', hoursAgo: 146, durationSeconds: 22 },
      { commit_sha: '4a75e182d9c03f44', status: 'success', hoursAgo: 216, durationSeconds: 51 },
      { commit_sha: '2c63b049e8a15d72', status: 'success', hoursAgo: 312, durationSeconds: 46 },
      { commit_sha: '8d19f370a5c24e68', status: 'success', hoursAgo: 456, durationSeconds: 49 },
    ],
  },
  {
    repo_url: 'https://github.com/demo/python-worker-sample.git',
    repo_name: 'demo/python-worker-sample',
    branch: 'main',
    runs: [
      {
        commit_sha: '7a92c41e5b0d8f36',
        status: 'success',
        hoursAgo: 20,
        durationSeconds: 31,
        steps: [
          { name: 'Syntax & Lint', command: 'python3 -m py_compile app.py', status: 'success', exit_code: 0 },
          { name: 'Run Pytest', command: 'pytest -q', status: 'success', exit_code: 0 },
        ],
        logs: [
          '🚀 Pipeline started for commit 7a92c41e5b0d8f36',
          '📦 Cloning https://github.com/demo/python-worker-sample.git (branch: main)...',
          '✅ Repository cloned',
          '📋 Using config from .pipeline.yml',
          '📋 Found 2 step(s) to run',
          '▶️ Step: Syntax & Lint  [python:3.11-alpine]',
          '  [stdout] Syntax check complete (0 errors)',
          '✅ "Syntax & Lint" passed',
          '▶️ Step: Run Pytest  [python:3.11-alpine]',
          '  [stdout] 12 passed in 1.84s',
          '✅ "Run Pytest" passed',
          '🎉 Pipeline PASSED',
        ],
      },
      { commit_sha: '1b54d82a6f9c3e07', status: 'success', hoursAgo: 120, durationSeconds: 29 },
      { commit_sha: 'f0c83a17d4e62b99', status: 'success', hoursAgo: 290, durationSeconds: 33 },
      { commit_sha: '8e41b752c0a96d14', status: 'failed', hoursAgo: 408, durationSeconds: 18 },
    ],
  },
];

async function ensureDemoUser(db) {
  const existing = await db.query(
    `SELECT id, email, role, created_at FROM users WHERE email = $1`,
    [DEMO_EMAIL]
  );

  if (existing.rows.length > 0) {
    if (existing.rows[0].role !== 'viewer') {
      const updated = await db.query(
        `UPDATE users SET role = 'viewer' WHERE id = $1 RETURNING id, email, role, created_at`,
        [existing.rows[0].id]
      );
      return updated.rows[0];
    }
    return existing.rows[0];
  }

  const randomPassword = crypto.randomBytes(32).toString('hex');
  const passwordHash = await hashPassword(randomPassword);
  const created = await db.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, 'viewer')
     ON CONFLICT (email) DO UPDATE SET role = 'viewer'
     RETURNING id, email, role, created_at`,
    [DEMO_EMAIL, passwordHash]
  );
  return created.rows[0];
}

function buildRunDetails(pipeline, run) {
  if (run.status === 'pending') {
    return { steps: [], logs: [] };
  }

  if (Array.isArray(run.steps) && run.steps.length > 0 && Array.isArray(run.logs) && run.logs.length > 0) {
    return { steps: run.steps, logs: run.logs };
  }

  const isPython = pipeline.repo_name.includes('python');
  const image = isPython ? 'python:3.11-alpine' : 'node:20-alpine';
  const configFile = isPython || pipeline.repo_name.includes('node-api') ? '.pipeline.yml' : '.pipeline.json';
  const isSuccess = run.status === 'success';

  const steps = isPython
    ? [
        { name: 'Syntax & Lint', command: 'python3 -m py_compile app.py', status: 'success', exit_code: 0 },
        {
          name: 'Run Pytest',
          command: 'pytest -q',
          status: isSuccess ? 'success' : 'failed',
          exit_code: isSuccess ? 0 : 1,
        },
      ]
    : [
        { name: 'Install Dependencies', command: 'npm ci', status: 'success', exit_code: 0 },
        {
          name: 'Run Tests',
          command: 'npm test',
          status: isSuccess ? 'success' : 'failed',
          exit_code: isSuccess ? 0 : 1,
        },
        ...(isSuccess
          ? [{ name: 'Build Check', command: 'npm run build', status: 'success', exit_code: 0 }]
          : []),
      ];

  const logs = [
    `🚀 Pipeline started for commit ${run.commit_sha}`,
    `📦 Cloning ${pipeline.repo_url} (branch: ${pipeline.branch})...`,
    '✅ Repository cloned',
    `📋 Using config from ${configFile}`,
    `📋 Found ${isPython ? 2 : 3} step(s) to run`,
    `▶️ Step: ${steps[0].name}  [${image}]`,
    `   Command: ${steps[0].command}`,
    `  [stdout] ${isPython ? 'Syntax check complete (0 errors)' : 'added 142 packages in 8s'}`,
    `✅ "${steps[0].name}" passed`,
    `▶️ Step: ${steps[1].name}  [${image}]`,
    `   Command: ${steps[1].command}`,
  ];

  if (isSuccess) {
    logs.push(
      `  [stdout] ${isPython ? '12 passed in 1.92s' : 'All test suites passed!'}`,
      `✅ "${steps[1].name}" passed`
    );
    if (!isPython) {
      logs.push(
        `▶️ Step: ${steps[2].name}  [${image}]`,
        `   Command: ${steps[2].command}`,
        '  [stdout] Build complete!',
        `✅ "${steps[2].name}" passed`
      );
    }
    logs.push('🎉 Pipeline PASSED');
  } else {
    logs.push(
      `  [stderr] ${isPython ? 'AssertionError: expected status 200, got 500' : 'FAIL: test assertion failed in CI check'}`,
      `❌ "${steps[1].name}" failed (exit code: 1)`,
      '💥 Pipeline FAILED'
    );
  }

  return { steps, logs };
}

async function insertRunDetails(db, runId, steps, logs, triggeredAt, completedAt, insertSteps = true) {
  let firstStepId = null;

  if (insertSteps) {
    for (const step of steps) {
      const insertedStep = await db.query(
        `INSERT INTO steps (run_id, name, command, status, exit_code, started_at, completed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [runId, step.name, step.command, step.status, step.exit_code, triggeredAt, completedAt]
      );
      if (!firstStepId) firstStepId = insertedStep.rows[0].id;
    }
  } else {
    const existingStep = await db.query(
      `SELECT id FROM steps WHERE run_id = $1 ORDER BY id LIMIT 1`,
      [runId]
    );
    firstStepId = existingStep.rows[0]?.id || null;
  }

  for (const line of logs) {
    await db.query(
      `INSERT INTO logs (run_id, step_id, line, logged_at)
       VALUES ($1, $2, $3, $4)`,
      [runId, firstStepId, line, triggeredAt]
    );
  }
}

async function seedDemoData(db) {
  const demoUser = await ensureDemoUser(db);
  const now = Date.now();

  for (const pipeline of DEMO_PIPELINES) {
    let pipelineId;
    const existingPipeline = await db.query(
      `SELECT id FROM pipelines WHERE repo_url = $1 AND branch = $2`,
      [pipeline.repo_url, pipeline.branch]
    );

    if (existingPipeline.rows.length > 0) {
      pipelineId = existingPipeline.rows[0].id;
    } else {
      const inserted = await db.query(
        `INSERT INTO pipelines (user_id, repo_url, repo_name, branch)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [demoUser.id, pipeline.repo_url, pipeline.repo_name, pipeline.branch]
      );
      pipelineId = inserted.rows[0].id;
    }

    const existingDemoRuns = await db.query(
      `SELECT r.id, r.commit_sha, r.status, r.triggered_at, r.completed_at,
              (SELECT COUNT(*)::int FROM logs l WHERE l.run_id = r.id) AS log_count,
              (SELECT COUNT(*)::int FROM steps s WHERE s.run_id = r.id) AS step_count
       FROM runs r
       WHERE r.pipeline_id = $1 AND r.triggered_by = 'demo-seed'`,
      [pipelineId]
    );

    if (existingDemoRuns.rows.length > 0) {
      for (const existingRun of existingDemoRuns.rows) {
        if (existingRun.status === 'pending' || existingRun.log_count > 0) continue;
        const seedDef = pipeline.runs.find((r) => r.commit_sha === existingRun.commit_sha) || {
          commit_sha: existingRun.commit_sha,
          status: existingRun.status,
        };
        const { steps, logs } = buildRunDetails(pipeline, seedDef);
        await insertRunDetails(
          db,
          existingRun.id,
          steps,
          logs,
          existingRun.triggered_at,
          existingRun.completed_at || existingRun.triggered_at,
          existingRun.step_count === 0
        );
      }
      continue;
    }

    for (const run of pipeline.runs) {
      const triggeredAt = new Date(now - run.hoursAgo * 60 * 60 * 1000);
      const completedAt = run.status === 'pending'
        ? null
        : new Date(triggeredAt.getTime() + run.durationSeconds * 1000);

      const insertedRun = await db.query(
        `INSERT INTO runs (pipeline_id, commit_sha, status, triggered_at, completed_at, triggered_by)
         VALUES ($1, $2, $3, $4, $5, 'demo-seed') RETURNING id`,
        [pipelineId, run.commit_sha, run.status, triggeredAt, completedAt]
      );
      const runId = insertedRun.rows[0].id;
      const { steps, logs } = buildRunDetails(pipeline, run);

      if (logs.length > 0 || steps.length > 0) {
        await insertRunDetails(db, runId, steps, logs, triggeredAt, completedAt, true);
      }
    }
  }

  return demoUser;
}

if (require.main === module) {
  require('dotenv').config();
  const { Pool } = require('pg');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  seedDemoData(pool)
    .then((user) => {
      console.log(`✅ Demo account & sample runs ready (${user.email}, role: ${user.role})`);
      return pool.end();
    })
    .catch((err) => {
      console.error('❌ Demo seed failed:', err);
      process.exit(1);
    });
}

module.exports = { DEMO_EMAIL, ensureDemoUser, seedDemoData };
