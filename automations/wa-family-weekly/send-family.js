#!/usr/bin/env node
//
// send-family.js — send the generated weekly-corner message to a WhatsApp group.
//
// Reuses the wa-morning WhatsApp infrastructure: the linked LocalAuth session in
// ../wa-morning/.wwebjs_auth (no QR) and, preferentially, wa-morning's own
// node_modules copy of whatsapp-web.js (the version already fixed for the
// current WA Web release).
//
// Behavior:
//   - GROUP_ID comes from .env in this directory (must end with @g.us).
//   - Sends the exact content of message.txt.
//   - Guards (each failure logs the reason and exits non-zero WITHOUT sending):
//       * message.txt exists and is non-empty
//       * message.txt is fresher than .last-sent (skip with --force)
//       * no wa-morning sender process is currently running
//       * the Chromium Singleton lock on the shared session is not held/stale
//   - Waits for server ack (>= 1). Logs SENT to logs/wa-family.log and updates
//     .last-sent only on a confirmed send; logs WARNING if unconfirmed.
//
// Exit codes: 0 ok, 1 guard/config/send failure, 3 session busy (graceful),
//             4 sent but unconfirmed (no server ack in time).

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SCRIPT_DIR = __dirname;
const WA_MORNING_DIR = path.resolve(SCRIPT_DIR, '..', 'wa-morning');
const ENV_FILE = path.join(SCRIPT_DIR, '.env');
const MESSAGE_FILE = path.join(SCRIPT_DIR, 'message.txt');
const LAST_SENT_FILE = path.join(SCRIPT_DIR, '.last-sent');
const LOG_DIR = path.join(SCRIPT_DIR, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'wa-family.log');

const READY_TIMEOUT_MS = 180 * 1000; // time allowed for the client to reach 'ready'
const ACK_TIMEOUT_MS = 60 * 1000;    // time allowed for the server ack after send

const FORCE = process.argv.includes('--force');

// ---------------------------------------------------------------- logging ---

fs.mkdirSync(LOG_DIR, { recursive: true });

function log(line) {
  const stamped = `[${new Date().toISOString()}] ${line}`;
  fs.appendFileSync(LOG_FILE, stamped + '\n');
  console.error(stamped);
}

function fail(reason, code = 1) {
  log(`${code === 3 ? 'BLOCKED' : 'FAILED'}: ${reason}`);
  process.exit(code);
}

// ------------------------------------------------------------------ guards ---

function loadEnv(file) {
  const env = {};
  if (!fs.existsSync(file)) return env;
  for (const rawLine of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return env;
}

const env = loadEnv(ENV_FILE);
const GROUP_ID = env.GROUP_ID || '';
if (!GROUP_ID) fail(`GROUP_ID is not set — create ${ENV_FILE} with GROUP_ID=<id>@g.us`);
if (!/@g\.us$/.test(GROUP_ID)) fail(`GROUP_ID "${GROUP_ID}" does not look like a group id (must end with @g.us)`);

if (!fs.existsSync(MESSAGE_FILE)) fail(`${MESSAGE_FILE} does not exist — run generate.sh first`);
const messageText = fs.readFileSync(MESSAGE_FILE, 'utf8').replace(/\s+$/, '');
if (!messageText) fail(`${MESSAGE_FILE} is empty — run generate.sh first`);

const messageMtime = fs.statSync(MESSAGE_FILE).mtime;
if (!FORCE && fs.existsSync(LAST_SENT_FILE)) {
  const lastSent = new Date(fs.readFileSync(LAST_SENT_FILE, 'utf8').trim());
  if (!isNaN(lastSent) && messageMtime <= lastSent) {
    fail(
      `message.txt (mtime ${messageMtime.toISOString()}) is not fresher than the last ` +
      `successful send (${lastSent.toISOString()}) — run generate.sh for a new episode, ` +
      `or re-run with --force to send anyway`
    );
  }
}

// Never run alongside the wa-morning sender — both share the same session.
function waMorningIsRunning() {
  try {
    const out = execFileSync('pgrep', ['-f', 'wa-morning/(send|test-group)\\.js'], { encoding: 'utf8' });
    return out.trim().length > 0;
  } catch (e) {
    return false; // pgrep exits 1 when nothing matches (or is unavailable)
  }
}
if (waMorningIsRunning()) {
  fail('a wa-morning sender (send.js / test-group.js) is currently running — refusing to touch the shared session; try again when it finishes', 3);
}

// Shared session location. Auto-detect the LocalAuth session folder so we match
// wa-morning's clientId exactly ('session' for the default, 'session-<id>' otherwise).
const AUTH_DIR = env.WA_AUTH_DIR || path.join(WA_MORNING_DIR, '.wwebjs_auth');
if (!fs.existsSync(AUTH_DIR)) {
  fail(`WhatsApp auth dir not found at ${AUTH_DIR} — expected the linked wa-morning session (set WA_AUTH_DIR in .env to override)`);
}
const sessionDirs = fs.readdirSync(AUTH_DIR).filter((d) =>
  /^session(-.+)?$/.test(d) && fs.statSync(path.join(AUTH_DIR, d)).isDirectory()
);
if (sessionDirs.length === 0) {
  fail(`no session folder inside ${AUTH_DIR} — the wa-morning session does not seem to be linked`);
}
const sessionDir = sessionDirs.includes('session') ? 'session' : sessionDirs[0];
const clientId = sessionDir === 'session' ? undefined : sessionDir.replace(/^session-/, '');

// Chromium Singleton lock check: held by a live process → busy (graceful exit);
// left by a dead process → stale, needs the pkill/Singleton cleanup.
const lockPath = path.join(AUTH_DIR, sessionDir, 'SingletonLock');
if (fs.existsSync(lockPath) || isSymlink(lockPath)) {
  const pid = lockPid(lockPath);
  if (pid && processAlive(pid)) {
    fail(`the WhatsApp session is in use by a live Chromium process (pid ${pid}, probably wa-morning) — not touching it; try again later`, 3);
  }
  fail(
    `stale Chromium Singleton lock at ${lockPath} (owner process is gone). ` +
    `Apply the wa-morning fix: pkill -f chrom ; rm -f '${path.join(AUTH_DIR, sessionDir)}'/Singleton* ` +
    `then re-run`
  );
}

function isSymlink(p) {
  try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { return false; }
}
function lockPid(p) {
  try {
    const target = fs.readlinkSync(p); // format: <hostname>-<pid>
    const m = target.match(/-(\d+)$/);
    return m ? Number(m[1]) : null;
  } catch (e) {
    return null;
  }
}
function processAlive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

// ------------------------------------------------- whatsapp-web.js loading ---

// Prefer wa-morning's node_modules — that copy is the version already fixed for
// the current WA Web release. Fall back to a normal require.
function loadWweb() {
  const candidates = [path.join(WA_MORNING_DIR, 'node_modules', 'whatsapp-web.js'), 'whatsapp-web.js'];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (e) {
      if (e.code !== 'MODULE_NOT_FOUND' || !String(e.message).includes('whatsapp-web.js')) throw e;
    }
  }
  fail(`whatsapp-web.js not found — expected it in ${path.join(WA_MORNING_DIR, 'node_modules')} (or install it here)`);
}

const { Client, LocalAuth } = loadWweb();

// -------------------------------------------------------------------- send ---

const client = new Client({
  authStrategy: new LocalAuth({ clientId, dataPath: AUTH_DIR }),
  // Share wa-morning's WA Web version cache. The default LocalWebCache path is
  // relative to cwd, so without this a run from this directory would fetch a
  // fresh (possibly broken) WA Web build instead of the one wa-morning has
  // already proven to work.
  webVersionCache: { type: 'local', path: path.join(WA_MORNING_DIR, '.wwebjs_cache') },
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  },
});

let finished = false;
async function finish(code) {
  if (finished) return;
  finished = true;
  try { await client.destroy(); } catch (e) { /* already down */ }
  process.exit(code);
}

const readyTimer = setTimeout(() => {
  log(`FAILED: client not ready within ${READY_TIMEOUT_MS / 1000}s — aborting without sending`);
  finish(1);
}, READY_TIMEOUT_MS);

client.on('qr', () => {
  clearTimeout(readyTimer);
  log(`FAILED: got a QR prompt — the wa-morning session in ${AUTH_DIR} was not picked up (wrong path, or the session was unlinked). Not sending.`);
  finish(1);
});

client.on('auth_failure', (msg) => {
  clearTimeout(readyTimer);
  log(`FAILED: WhatsApp auth failure: ${msg}`);
  finish(1);
});

client.on('ready', async () => {
  clearTimeout(readyTimer);
  try {
    const chat = await client.getChatById(GROUP_ID).catch(() => null);
    if (!chat || !chat.isGroup) {
      log(`FAILED: group ${GROUP_ID} not found in this account's chats — check GROUP_ID in .env`);
      return finish(1);
    }

    log(`sending to "${chat.name}" (${GROUP_ID}), ${messageText.length} chars${FORCE ? ' [--force]' : ''}`);
    const sent = await client.sendMessage(GROUP_ID, messageText);
    const ack = await waitForServerAck(sent);

    if (ack !== null) {
      fs.writeFileSync(LAST_SENT_FILE, new Date().toISOString() + '\n');
      log(`SENT: group=${GROUP_ID} ack=${ack} chars=${messageText.length}`);
      return finish(0);
    }
    log(`WARNING: message sent to ${GROUP_ID} but no server ack within ${ACK_TIMEOUT_MS / 1000}s — NOT updating .last-sent; verify on the phone`);
    return finish(4);
  } catch (e) {
    log(`FAILED: error during send: ${e.message}`);
    return finish(1);
  }
});

// Server ack levels: -1 error, 0 pending, 1 server, 2 device, 3 read.
function waitForServerAck(sent) {
  return new Promise((resolve) => {
    if (sent.ack >= 1) return resolve(sent.ack);
    const timer = setTimeout(() => { cleanup(); resolve(null); }, ACK_TIMEOUT_MS);
    const onAck = (msg, ack) => {
      if (msg.id._serialized === sent.id._serialized && ack >= 1) {
        cleanup();
        resolve(ack);
      }
    };
    const cleanup = () => { clearTimeout(timer); client.removeListener('message_ack', onAck); };
    client.on('message_ack', onAck);
  });
}

client.initialize().catch((e) => {
  clearTimeout(readyTimer);
  if (/Singleton|profile.*(in use|already)/i.test(e.message)) {
    log(
      `FAILED: Chromium refused to open the shared profile (${e.message.split('\n')[0]}). ` +
      `Apply the wa-morning fix: pkill -f chrom ; rm -f '${path.join(AUTH_DIR, sessionDir)}'/Singleton* then re-run`
    );
  } else {
    log(`FAILED: client initialize failed: ${e.message}`);
  }
  finish(1);
});
