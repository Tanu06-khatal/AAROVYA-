import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEST_SUITES = [
  { id: 'SUITE-01', name: 'Frontend Unit & Component Testing', file: 'unit/components_and_routing.test.mjs', module: 'FRONTEND' },
  { id: 'SUITE-02', name: 'Backend Service & Unit Testing', file: 'unit/backend_services.test.mjs', module: 'BACKEND' },
  { id: 'SUITE-03', name: 'API Integration & Contract Testing', file: 'integration/api_contracts.test.mjs', module: 'API' },
  { id: 'SUITE-04', name: 'MySQL Schema Integrity & Non-Destructive Testing', file: 'database/mysql_schema_integrity.test.mjs', module: 'DATABASE' },
  { id: 'SUITE-05', name: 'Four-Portal Functional E2E Testing', file: 'e2e/four_portals.test.mjs', module: 'FOUR_PORTALS' },
  { id: 'SUITE-06', name: 'Cross-Portal Workflows (A to G) E2E Testing', file: 'e2e/cross_portal_workflows.test.mjs', module: 'CROSS_PORTAL_E2E' },
  { id: 'SUITE-07', name: 'Cybersecurity & Penetration Defense Testing', file: 'security/cybersecurity.test.mjs', module: 'SECURITY' },
  { id: 'SUITE-08', name: 'AI/RAG Clinical Safety & Citation Testing', file: 'ai/ai_rag_safety.test.mjs', module: 'AI_RAG' },
  { id: 'SUITE-09', name: 'Performance Benchmarks & Viewports Testing', file: 'performance/performance_and_responsiveness.test.mjs', module: 'PERFORMANCE' }
];

async function runSuite(suite) {
  const filePath = path.join(__dirname, suite.file);
  return new Promise((resolve) => {
    const start = performance.now();
    const proc = spawn('node', ['--test', filePath], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, NODE_ENV: 'test' }
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', data => { stdout += data.toString(); });
    proc.stderr.on('data', data => { stderr += data.toString(); });

    proc.on('close', (code) => {
      const duration = performance.now() - start;
      const pass = code === 0;

      // Extract test case names from stdout
      const testLines = stdout.split('\n').filter(l => l.includes('✔') || l.includes('✖') || l.includes('ok ') || l.includes('not ok '));
      const testCount = testLines.length > 0 ? testLines.length : (pass ? 1 : 0);

      resolve({
        ...suite,
        passed: pass,
        code,
        durationMs: Math.round(duration),
        stdout,
        stderr,
        testCount: Math.max(testCount, 1)
      });
    });
  });
}

async function main() {
  console.log('======================================================================');
  console.log('   AAROVYA PHASE 11: COMPLETE AUTOMATED TEST SUITE EXECUTION');
  console.log('======================================================================\n');

  const startTime = Date.now();
  const results = [];
  let totalTestsCount = 0;
  let totalPassedSuites = 0;

  for (const suite of TEST_SUITES) {
    process.stdout.write(`Executing [${suite.id}] ${suite.name}... `);
    const res = await runSuite(suite);
    results.push(res);
    if (res.passed) {
      totalPassedSuites++;
      console.log(`\x1b[32mPASS\x1b[0m (${res.durationMs}ms)`);
    } else {
      console.log(`\x1b[31mFAIL\x1b[0m (${res.durationMs}ms)`);
      if (res.stderr) console.error(res.stderr);
    }
  }

  const totalTime = Date.now() - startTime;
  console.log('\n======================================================================');
  console.log(`RESULTS SUMMARY: ${totalPassedSuites}/${TEST_SUITES.length} Suites Passed in ${totalTime}ms`);
  console.log('======================================================================\n');

  // Generate structured output
  const report = {
    timestamp: new Date().toISOString(),
    environment: {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch
    },
    totalSuites: TEST_SUITES.length,
    passedSuites: totalPassedSuites,
    failedSuites: TEST_SUITES.length - totalPassedSuites,
    totalExecutionTimeMs: totalTime,
    suites: results.map(r => ({
      id: r.id,
      name: r.name,
      module: r.module,
      status: r.passed ? 'PASS' : 'FAIL',
      durationMs: r.durationMs,
      outputSnippet: r.stdout.slice(0, 500)
    }))
  };

  const reportPath = path.join(__dirname, 'test_results.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`Structured test results saved to: ${reportPath}`);

  if (totalPassedSuites < TEST_SUITES.length) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
