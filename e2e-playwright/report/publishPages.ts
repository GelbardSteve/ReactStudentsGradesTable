import fs from 'node:fs';
import path from 'node:path';

/*
 * Adds a new Allure report to a checkout of the gh-pages branch:
 * deletes reports older than KEEP_DAYS, copies the new report, and rebuilds the home page (list of all reports).
 * Usage: node report/publishPages.ts <gh-pages dir> <new report dir>
 * Env: REPORT_DIR (reports/<date>_<run id>), RESULT (e2e job result), BRANCH, PR_NUMBER (optional)
 * Runs with plain Node 24 (type stripping), so it must not use enums or project imports.
 */

const KEEP_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const [pagesDir, newReportDir] = process.argv.slice(2);
const { REPORT_DIR, RESULT, BRANCH, PR_NUMBER } = process.env;

if (!pagesDir || !newReportDir || !REPORT_DIR || !RESULT || !BRANCH) {
  console.error('Usage: REPORT_DIR=... RESULT=... BRANCH=... node report/publishPages.ts <gh-pages dir> <new report dir>');
  process.exit(1);
}

const reportsDir = path.join(pagesDir, 'reports');
const RUN_INFO = 'run-info.txt';

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const listReports = () =>
  fs
    .readdirSync(reportsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

// Folders are named <date>_<run id>, so comparing names as text compares dates
function deleteOldReports() {
  const cutoff = new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString().slice(0, 10);
  for (const dir of listReports()) {
    if (dir < cutoff) fs.rmSync(path.join(reportsDir, dir), { recursive: true, force: true });
  }
}

// Copies the report and saves a short description of the run, shown on the home page
function addReport(reportDir: string) {
  const target = path.join(pagesDir, reportDir);
  fs.cpSync(newReportDir, target, { recursive: true });

  const time = new Date().toISOString().slice(11, 16);
  const status = RESULT === 'success' ? '✅ passed' : '❌ failed';
  const info = [`${time} UTC`, PR_NUMBER && `PR #${PR_NUMBER}`, BRANCH, status].filter(Boolean).join(' · ');
  fs.writeFileSync(path.join(target, RUN_INFO), `${info}\n`);
}

// Home page (the site's main address): all reports, newest first
function writeHomePage() {
  const items = listReports()
    .sort()
    .reverse()
    .map((dir) => {
      const date = dir.split('_')[0];
      // Reports published before run-info.txt existed have no description
      const infoFile = path.join(reportsDir, dir, RUN_INFO);
      const info = fs.existsSync(infoFile) ? ` · ${escapeHtml(fs.readFileSync(infoFile, 'utf-8').trim())}` : '';
      return `<li><a href="reports/${encodeURIComponent(dir)}/">${escapeHtml(date)}</a>${info}</li>`;
    });

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>E2E reports</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 16px}li{margin:8px 0}</style>
</head>
<body>
<h1>E2E Allure reports</h1>
<ul>
${items.join('\n')}
</ul>
</body>
</html>
`;
  fs.writeFileSync(path.join(pagesDir, 'index.html'), html);
}

fs.mkdirSync(reportsDir, { recursive: true });
deleteOldReports();
addReport(REPORT_DIR);
writeHomePage();
// Tells GitHub Pages to serve the files as they are (no Jekyll build)
fs.writeFileSync(path.join(pagesDir, '.nojekyll'), '');
