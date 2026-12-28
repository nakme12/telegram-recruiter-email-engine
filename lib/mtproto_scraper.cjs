/**
 * MTPROTO SCRAPER — DIRECT TELEGRAM USER API (GRAMJS)
 * Fetches messages from both public & private channels via Telegram API
 * without browser/CDP/DOM flakiness.
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const { splitDigest } = require('./digest_splitter.cjs');
const { parseBlock } = require('./block_parser.cjs');
const { evaluateExperience } = require('./experience_guard.cjs');

const SESSION_FILE = path.join(__dirname, '..', '.tg_session');
const ENV_FILE = path.join(__dirname, '..', '.env');

function loadLocalEnv() {
  if (!fs.existsSync(ENV_FILE)) return;
  const lines = fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, ans => { rl.close(); resolve(ans.trim()); }));
}

async function getMtprotoClient() {
  loadLocalEnv();
  const apiId = parseInt(process.env.TG_API_ID || '', 10);
  const apiHash = (process.env.TG_API_HASH || '').trim();
  if (!apiId || !apiHash) {
    throw new Error('Missing TG_API_ID or TG_API_HASH environment variables.');
  }

  let savedSession = process.env.TG_SESSION || '';
  if (!savedSession && fs.existsSync(SESSION_FILE)) {
    savedSession = fs.readFileSync(SESSION_FILE, 'utf8').trim();
  }

  const client = new TelegramClient(new StringSession(savedSession), apiId, apiHash, {
    connectionRetries: 5,
  });

  await client.start({
    phoneNumber: async () => await ask('Enter Telegram phone number (+91...): '),
    password: async () => await ask('Enter 2FA password (if any): '),
    phoneCode: async () => await ask('Enter OTP code from Telegram: '),
    onError: (err) => console.error('MTProto auth error:', err.message),
  });

  const sessionStr = client.session.save();
  if (sessionStr && sessionStr !== savedSession) {
    fs.writeFileSync(SESSION_FILE, sessionStr, 'utf8');
  }

  return client;
}

async function scrapeChannelMTProto(channel, cutoffMs, client) {
  const handle = channel.replace(/^@/, '');
  const jobs = [];

  try {
    for await (const msg of client.iterMessages(handle, { limit: 200 })) {
      if (!msg.date) continue;
      const tsMs = msg.date * 1000;
      if (tsMs < cutoffMs) break;

      const text = (msg.message || '').trim();
      if (!text) continue;

      const blocks = splitDigest(text);
      const dateIso = new Date(tsMs).toISOString();
      const postUrl = `https://t.me/${handle}/${msg.id}`;

      for (const block of blocks) {
        const parsed = parseBlock(block, handle, dateIso, postUrl);
        if (!parsed || (!parsed.email && !parsed.applyLink)) continue;

        if (parsed.category === 'ELIGIBLE_0_TO_2_YOE' && parsed.experience === 'Not specified') {
          const bodyExp = evaluateExperience(block);
          if (!bodyExp.allowed) parsed.category = bodyExp.category;
        }

        jobs.push(parsed);
      }
    }
  } catch (err) {
    console.error(`\n  [MTProto Error @${handle}]: ${err.message}`);
  }

  return jobs;
}

module.exports = { getMtprotoClient, scrapeChannelMTProto };
