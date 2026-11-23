/**
 * CAMPUS360 — Process Manager & Startup Script
 *
 * Usage:  node start.js
 *
 * Starts MongoDB, Backend and Frontend.
 * Auto-restarts any service that crashes.
 * Auto-seeds the database if empty.
 * Press Ctrl+C to stop everything.
 */

const { spawn, execSync } = require('child_process');
const net  = require('net');
const fs   = require('fs');
const path = require('path');

// ── Config ──────────────────────────────────────────────────────
const MONGO_EXE  = 'C:\\Users\\USER\\Downloads\\mongodb-win32-x86_64-windows-9.0.4\\bin\\mongod.exe';
const MONGO_DATA = 'C:\\Users\\USER\\Downloads\\mongodb-win32-x86_64-windows-9.0.4\\data-fresh';
const MONGO_LOCK = path.join(MONGO_DATA, 'mongod.lock');
const BACKEND_DIR  = path.join(__dirname, 'backend');
const FRONTEND_DIR = path.join(__dirname, 'frontend');
const RESTART_DELAY = 3000;
// ────────────────────────────────────────────────────────────────

const procs = {};

const log = (svc, msg) => {
  const t = new Date().toLocaleTimeString();
  // Only print non-JSON lines to keep output readable
  const isJson = msg.trim().startsWith('{');
  if (!isJson) console.log(`[${t}] [${svc}] ${msg}`);
};

function isPortFree(port) {
  return new Promise(resolve => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.once('listening', () => { s.close(); resolve(true); });
    s.listen(port, '127.0.0.1');
  });
}

function killPort(port) {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const pids = new Set();
    out.trim().split('\n').forEach(line => {
      if (!line.toUpperCase().includes('LISTENING')) return;
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid) && pid !== '0') pids.add(pid);
    });
    pids.forEach(pid => {
      try { execSync(`taskkill /PID ${pid} /F`); log('STARTUP', `Freed port ${port}`); } catch {}
    });
  } catch {}
}

function run(name, cmdArr, cwd, restartable = true) {
  if (procs[name]) return;

  // On Windows, .cmd files must use shell:true
  const isCmd = cmdArr[0].endsWith('.cmd') || cmdArr[0].endsWith('.bat');

  const child = spawn(cmdArr[0], cmdArr.slice(1), {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isCmd,          // shell only when needed
    windowsHide: true,
  });

  procs[name] = child;

  child.stdout.on('data', d => d.toString().split('\n').forEach(l => { if (l.trim()) log(name, l.trim()); }));
  child.stderr.on('data', d => d.toString().split('\n').forEach(l => {
    const t = l.trim();
    if (t && !t.startsWith('{')) log(name, `⚠ ${t}`);
  }));

  child.on('exit', (code, signal) => {
    delete procs[name];
    if (signal === 'SIGTERM' || signal === 'SIGINT') return;
    if (restartable) {
      log(name, `Stopped (${code ?? signal}). Restarting in ${RESTART_DELAY / 1000}s...`);
      setTimeout(() => run(name, cmdArr, cwd, restartable), RESTART_DELAY);
    }
  });

  child.on('error', err => log(name, `Error: ${err.message}`));
}

async function main() {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║   CAMPUS360 — Starting All Services  ║');
  console.log('╚══════════════════════════════════════╝\n');

  // 1. Clear MongoDB lock file
  try {
    if (fs.existsSync(MONGO_LOCK)) { fs.unlinkSync(MONGO_LOCK); log('STARTUP', 'MongoDB lock cleared'); }
  } catch { log('STARTUP', 'MongoDB may already be running — OK'); }

  // 2. Free port 4000 if occupied
  if (!(await isPortFree(4000))) {
    log('STARTUP', 'Port 4000 busy — freeing...');
    killPort(4000);
    await new Promise(r => setTimeout(r, 1000));
  }

  // 3. MongoDB
  log('MongoDB', 'Starting...');
  run('MongoDB', [MONGO_EXE, '--dbpath', MONGO_DATA, '--port', '27017'], 'C:\\', true);
  await new Promise(r => setTimeout(r, 2500));

  // 4. Backend
  log('Backend', 'Starting...');
  run('Backend', ['node', 'server.js'], BACKEND_DIR, true);
  await new Promise(r => setTimeout(r, 2000));

  // 5. Auto-seed (safe — skips if data already exists)
  log('Seed', 'Checking database...');
  const seed = spawn('node', ['scripts/seedDatabase.js'], {
    cwd: BACKEND_DIR, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
  });
  seed.stdout.on('data', d => d.toString().split('\n').forEach(l => { if (l.trim()) log('Seed', l.trim()); }));
  seed.stderr.on('data', d => {
    const t = d.toString().trim();
    if (t && !t.includes('Warning') && !t.includes('DeprecationWarning')) log('Seed', `⚠ ${t}`);
  });
  await new Promise(r => seed.on('exit', r));

  // 6. Frontend
  log('Frontend', 'Starting...');
  run('Frontend', ['npm', 'run', 'dev'], FRONTEND_DIR, true);

  // 7. Done
  await new Promise(r => setTimeout(r, 4000));
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║  ✓ All services started!                             ║');
  console.log('║                                                      ║');
  console.log('║  App:      http://localhost:3000                     ║');
  console.log('║  Register: http://localhost:3000/register            ║');
  console.log('║                                                      ║');
  console.log('║  Admin:    admin@campus360.edu / Admin@123456        ║');
  console.log('║  Student:  alice@student.campus360.edu / Student@123 ║');
  console.log('║                                                      ║');
  console.log('║  Press Ctrl+C to stop                                ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  // 8. Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nShutting down...');
    Object.values(procs).forEach(p => { try { p.kill('SIGTERM'); } catch {} });
    setTimeout(() => process.exit(0), 2000);
  });

  // Keep alive
  setInterval(() => {}, 30000);
}

main().catch(err => { console.error('Startup error:', err.message); process.exit(1); });
