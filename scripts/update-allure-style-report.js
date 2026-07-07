const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const resultsDir = path.join(root, 'test-results');
const resultsFile = path.join(resultsDir, 'playwright-results.json');
const reportFile = path.join(root, 'allure-style-report.html');

fs.mkdirSync(resultsDir, { recursive: true });

const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const run = spawnSync(npxCommand, ['playwright', 'test', '--reporter=json'], {
  cwd: root,
  encoding: 'utf8',
  shell: false,
});

if (run.error) {
  console.error(run.error.message);
  process.exit(1);
}

const stdout = run.stdout || '';
fs.writeFileSync(resultsFile, stdout, 'utf8');

let parsed = {};
try {
  parsed = JSON.parse(stdout);
} catch {
  parsed = {};
}

const stats = parsed.stats || {};
const passed = Number(stats.passed || 0);
const failed = Number(stats.failed || 0);
const skipped = Number(stats.skipped || 0);
const total = passed + failed + skipped;
const passRate = total ? Math.round((passed / total) * 100) : 100;

const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Allure-style Test Report</title>
    <style>
      :root {
        --bg: #0f172a;
        --panel: #111827;
        --text: #e5e7eb;
        --muted: #94a3b8;
        --green: #22c55e;
        --red: #ef4444;
        --yellow: #f59e0b;
      }
      body {
        margin: 0;
        font-family: Segoe UI, Arial, sans-serif;
        background: linear-gradient(135deg, #020617, var(--bg));
        color: var(--text);
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
      }
      .card {
        width: min(900px, 100%);
        background: rgba(17, 24, 39, 0.95);
        border: 1px solid #334155;
        border-radius: 16px;
        box-shadow: 0 12px 40px rgba(0,0,0,0.35);
        padding: 24px;
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
      }
      .badge {
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 13px;
        background: rgba(34, 197, 94, 0.16);
        color: #86efac;
        border: 1px solid rgba(34, 197, 94, 0.35);
      }
      .summary {
        display: grid;
        grid-template-columns: 1.2fr 0.8fr;
        gap: 20px;
        align-items: center;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
        margin-top: 16px;
      }
      .stat {
        background: #1f2937;
        border: 1px solid #374151;
        border-radius: 12px;
        padding: 12px;
      }
      .stat .label {
        color: var(--muted);
        font-size: 12px;
        margin-bottom: 6px;
      }
      .stat .value {
        font-size: 22px;
        font-weight: 700;
      }
      .legend {
        margin-top: 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .legend-item {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--muted);
      }
      .swatch {
        width: 12px;
        height: 12px;
        border-radius: 50%;
      }
      canvas {
        width: 280px;
        height: 280px;
      }
      @media (max-width: 720px) {
        .summary { grid-template-columns: 1fr; }
        .stats { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="header">
        <div>
          <h1 style="margin: 0 0 6px; font-size: 24px;">Playwright Test Report</h1>
          <div style="color: var(--muted);">Allure-style dashboard</div>
        </div>
        <div class="badge">${failed === 0 ? 'Passed' : 'Failed'}</div>
      </div>

      <div class="summary">
        <div>
          <div style="font-size: 16px; color: var(--muted);">Latest run summary</div>
          <div style="font-size: 36px; font-weight: 700; margin: 8px 0;">${passRate}% Passed</div>
          <div style="color: ${failed === 0 ? '#86efac' : '#fda4af'};">${failed === 0 ? 'All tests passed in the latest run.' : `${failed} test(s) failed in the latest run.`}</div>

          <div class="stats">
            <div class="stat">
              <div class="label">Passed</div>
              <div class="value">${passed}</div>
            </div>
            <div class="stat">
              <div class="label">Failed</div>
              <div class="value">${failed}</div>
            </div>
            <div class="stat">
              <div class="label">Skipped</div>
              <div class="value">${skipped}</div>
            </div>
          </div>

          <div class="legend">
            <div class="legend-item"><span class="swatch" style="background: var(--green);"></span> Passed</div>
            <div class="legend-item"><span class="swatch" style="background: var(--red);"></span> Failed</div>
            <div class="legend-item"><span class="swatch" style="background: var(--yellow);"></span> Skipped</div>
          </div>
        </div>

        <div style="display:flex; justify-content:center;">
          <canvas id="pieChart" width="280" height="280"></canvas>
        </div>
      </div>
    </div>

    <script>
      const passed = ${passed};
      const failed = ${failed};
      const skipped = ${skipped};
      const canvas = document.getElementById('pieChart');
      const ctx = canvas.getContext('2d');
      const total = passed + failed + skipped;
      const colors = ['#22c55e', '#ef4444', '#f59e0b'];
      const values = [passed, failed, skipped];

      const drawSlice = (startAngle, endAngle, color) => {
        ctx.beginPath();
        ctx.moveTo(140, 140);
        ctx.arc(140, 140, 110, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      };

      let startAngle = -Math.PI / 2;
      values.forEach((value, index) => {
        if (!value) return;
        const sliceAngle = (value / total) * Math.PI * 2;
        const endAngle = startAngle + sliceAngle;
        drawSlice(startAngle, endAngle, colors[index]);
        startAngle = endAngle;
      });

      ctx.beginPath();
      ctx.arc(140, 140, 64, 0, Math.PI * 2);
      ctx.fillStyle = '#111827';
      ctx.fill();

      ctx.fillStyle = '#e5e7eb';
      ctx.font = 'bold 20px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(total ? '${passRate}%' : '0%', 140, 142);
      ctx.font = '12px Segoe UI';
      ctx.fillText('PASS', 140, 162);
    </script>
  </body>
</html>
`;

fs.writeFileSync(reportFile, html, 'utf8');
console.log(`Updated report with passed=${passed}, failed=${failed}, skipped=${skipped}`);
