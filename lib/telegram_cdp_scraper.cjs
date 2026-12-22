/**
 * TELEGRAM WEB CDP SCRAPER (USES REAL LOGGED-IN BRAVE TELEGRAM ACCOUNT)
 * Connects to Brave via Chrome DevTools Protocol (http://127.0.0.1:9222).
 */

const { splitDigest } = require('./digest_splitter.cjs');
const { parseBlock } = require('./block_parser.cjs');

const CDP_HOST = process.env.CDP_HOST || 'http://127.0.0.1:9222';

async function getTelegramTabWsUrl() {
  try {
    const res = await fetch(`${CDP_HOST}/json/list`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const tabs = await res.json();
    const tgTab = tabs.find(t => t.type === 'page' && t.url && t.url.includes('web.telegram.org'));
    if (tgTab && tgTab.webSocketDebuggerUrl) return tgTab.webSocketDebuggerUrl;
    return null;
  } catch {
    return null;
  }
}

function cdpEval(ws, expression) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1e9);
    const onMessage = (event) => {
      const msg = JSON.parse(event.data.toString());
      if (msg.id === id) {
        ws.removeEventListener('message', onMessage);
        if (msg.error) return reject(new Error(msg.error.message));
        resolve(msg.result?.result?.value);
      }
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({
      id,
      method: 'Runtime.evaluate',
      params: { expression, returnByValue: true, awaitPromise: true }
    }));
  });
}

async function scrapeChannelViaCdp(channel, cutoffMs) {
  const wsUrl = await getTelegramTabWsUrl();
  if (!wsUrl) return [];

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  try {
    await cdpEval(ws, `window.location.hash = '#@${channel}'; 'navigated'`);
    await new Promise(r => setTimeout(r, 4000));

    const collected = new Map();
    for (let s = 0; s < 10; s++) {
      const batch = await cdpEval(ws, `(() => [...document.querySelectorAll('.bubble[data-mid], .Message[data-message-id]')].map(el => ({
        mid: el.getAttribute('data-mid') || el.getAttribute('data-message-id'),
        text: (el.querySelector('.message, .text-content')?.innerText || '').trim(),
        time: el.querySelector('.time-inner, .message-time, time')?.getAttribute('title') || ''
      })).filter(x => x.text && x.mid))()`);
      if (Array.isArray(batch)) {
        for (const m of batch) {
          if (!collected.has(m.mid)) collected.set(m.mid, m);
        }
      }
      await cdpEval(ws, `(() => { const sc = document.querySelector('.bubbles .scrollable-y, .MessageList'); if (sc) sc.scrollTop = 0; })()`);
      await new Promise(r => setTimeout(r, 800));
    }

    const jobs = [];
    for (const m of collected.values()) {
      const dateIso = m.time && !isNaN(Date.parse(m.time))
        ? new Date(m.time).toISOString()
        : new Date().toISOString();
      if (new Date(dateIso).getTime() < cutoffMs) continue;

      const postUrl = `https://t.me/${channel}/${m.mid}`;
      for (const u of splitDigest(m.text)) {
        const parsed = parseBlock(u, channel, dateIso, postUrl);
        if (parsed) jobs.push(parsed);
      }
    }
    return jobs;
  } finally {
    ws.close();
  }
}

module.exports = { scrapeChannelViaCdp };
