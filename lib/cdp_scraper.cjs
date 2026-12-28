/**
 * CDP SCRAPER — BRAVE LOGGED-IN TELEGRAM WEB
 * Connects to existing Brave CDP (http://127.0.0.1:9222) on web.telegram.org/k/
 * without launching a new browser instance.
 */

const { splitDigest } = require('./digest_splitter.cjs');
const { parseBlock } = require('./block_parser.cjs');
const { evaluateExperience } = require('./experience_guard.cjs');

const CDP_HTTP = 'http://127.0.0.1:9222';

async function getTelegramPageWs() {
  const listRes = await fetch(`${CDP_HTTP}/json/list`);
  const targets = await listRes.json();
  let tg = targets.find(t => t.type === 'page' && t.url && t.url.includes('web.telegram.org'));
  if (!tg) {
    const newRes = await fetch(`${CDP_HTTP}/json/new?https://web.telegram.org/k/`, { method: 'PUT' });
    tg = await newRes.json();
    await new Promise(r => setTimeout(r, 3500));
  }
  const ws = new WebSocket(tg.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve);
    ws.addEventListener('error', reject);
  });

  let id = 1;
  const send = (method, params = {}) => new Promise((resolve) => {
    const curId = id++;
    const handler = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id === curId) {
        ws.removeEventListener('message', handler);
        resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: curId, method, params }));
  });

  return { ws, send };
}

async function scrapeChannelCDP(channel, cutoffMs, session) {
  const { send } = session;
  const handle = channel.replace(/^@/, '');

  // Navigate directly to channel URL and reload so Telegram Web K loads the exact @handle
  await send('Page.navigate', { url: `https://web.telegram.org/k/#@${handle}` });
  await new Promise(r => setTimeout(r, 800));
  await send('Page.reload');
  await new Promise(r => setTimeout(r, 1500));

  // Wait up to 90s for channel messages to render
  let loaded = false;
  for (let w = 0; w < 180; w++) {
    await new Promise(r => setTimeout(r, 500));
    const chk = await send('Runtime.evaluate', {
      expression: `document.querySelectorAll('[data-mid][data-timestamp]').length`
    });
    if ((chk?.result?.value || 0) > 0) {
      loaded = true;
      break;
    }
  }
  if (!loaded) return [];

  // Jump to bottom of channel first so we start from the latest messages
  await send('Runtime.evaluate', {
    expression: `(() => {
      const scroller = document.querySelector('.bubbles .scrollable-y, .chat .scrollable-y');
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    })()`
  });
  await new Promise(r => setTimeout(r, 1200));

  // Scroll up to load more messages until we pass cutoffMs (safety cap 60 scrolls)
  const collected = new Map();
  let staleScrolls = 0;
  for (let scroll = 0; scroll < 60; scroll++) {
    const prevSize = collected.size;
    const msgRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const nodes = Array.from(document.querySelectorAll('[data-mid][data-timestamp]'));
        const items = nodes
          .map(n => {
            const tsSec = parseInt(n.getAttribute('data-timestamp'), 10) || 0;
            if (tsSec < 1000000000) return null;
            const textEl = n.querySelector('.message, .translatable-message') || n;
            const links = Array.from(n.querySelectorAll('a[href]')).map(a => a.href).filter(h => h.startsWith('http'));
            return {
              mid: n.getAttribute('data-mid'),
              tsMs: tsSec * 1000,
              text: (textEl.innerText || '').trim(),
              links
            };
          })
          .filter(Boolean);
        const scroller = document.querySelector('.bubbles .scrollable-y, .chat .scrollable-y');
        if (nodes.length > 0) nodes[0].scrollIntoView({ block: 'start' });
        if (scroller) scroller.scrollTop = 0;
        return JSON.stringify(items);
      })()`
    });

    const batch = JSON.parse(msgRes?.result?.value || '[]');
    let oldestTs = Infinity;
    for (const item of batch) {
      if (item.tsMs && item.tsMs < oldestTs) oldestTs = item.tsMs;
      if (!collected.has(item.mid)) collected.set(item.mid, item);
    }

    if (batch.length === 0 || oldestTs < cutoffMs) break;
    staleScrolls = collected.size === prevSize ? staleScrolls + 1 : 0;
    if (staleScrolls >= 5) break;
    await new Promise(r => setTimeout(r, 2000));
  }

  const rawMsgs = Array.from(collected.values());
  const jobs = [];

  for (const m of rawMsgs) {
    if (!m.tsMs || m.tsMs < cutoffMs) continue;
    if (!m.text) continue;

    const fullText = m.links.length > 0 ? `${m.text}\n${m.links.join('\n')}` : m.text;
    const blocks = splitDigest(fullText);
    const dateIso = new Date(m.tsMs).toISOString();
    const postUrl = `https://t.me/${handle}`;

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

  return jobs;
}

module.exports = { getTelegramPageWs, scrapeChannelCDP };
