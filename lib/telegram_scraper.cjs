/**
 * TELEGRAM PUBLIC CHANNEL SCRAPER (HTTPS FETCH + BACKWARD PAGINATION)
 */

const https = require('https');
const { cleanHtml, splitDigest } = require('./digest_splitter.cjs');
const { parseBlock } = require('./block_parser.cjs');
const { getTelegramPageWs, scrapeChannelCDP } = require('./cdp_scraper.cjs');

function fetchUrl(url, maxRedirects = 3) {
  return new Promise((resolve) => {
    if (maxRedirects < 0) return resolve({ error: 'too_many_redirects', html: '' });
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let redirectUrl = res.headers.location;
        if (!redirectUrl.startsWith('http')) {
          const u = new URL(url);
          redirectUrl = `${u.origin}${redirectUrl}`;
        }
        return resolve(fetchUrl(redirectUrl, maxRedirects - 1));
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, html: data }));
    });
    req.on('error', (err) => resolve({ error: err.message, html: '' }));
    req.setTimeout(12000, () => {
      req.destroy();
      resolve({ error: 'timeout', html: '' });
    });
  });
}

async function scrapeChannel(channel, cutoffMs) {
  let currentUrl = `https://t.me/s/${channel}`;
  let pageCount = 0;
  const channelJobs = [];

  while (currentUrl && pageCount < 8) {
    try {
      const res = await fetchUrl(currentUrl);
      if (!res.html) break;

      const messageBlocks = res.html.split('<div class="tgme_widget_message_wrap');
      if (pageCount === 0 && messageBlocks.length <= 1) {
        let cdpSession = null;
        try {
          cdpSession = await getTelegramPageWs();
          const cdpJobs = await scrapeChannelCDP(channel, cutoffMs, cdpSession);
          channelJobs.push(...cdpJobs);
        } catch {
          // CDP not running; skip private/non-preview channel
        } finally {
          if (cdpSession && cdpSession.ws) cdpSession.ws.close();
        }
        break;
      }
      let oldestDateMs = Date.now();

      for (let i = 1; i < messageBlocks.length; i++) {
        const block = messageBlocks[i];
        const timeMatch = block.match(/<time datetime="([^"]+)"/i);
        const dateIso = timeMatch ? timeMatch[1] : null;
        if (!dateIso) continue; // Fail-closed: discard posts without verifiable timestamp
        const tMs = new Date(dateIso).getTime();
        if (isNaN(tMs)) continue;
        if (tMs < oldestDateMs) oldestDateMs = tMs;
        if (tMs < cutoffMs) continue; // Skip messages older than cutoff

        const textMatch = block.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
        if (!textMatch) continue;

        const linkMatch = block.match(/href="(https:\/\/t\.me\/[^\/]+\/\d+)"/i);
        const postUrl = linkMatch ? linkMatch[1] : `https://t.me/s/${channel}`;

        const cleanText = cleanHtml(textMatch[1]).trim();
        const units = splitDigest(cleanText);

        for (const u of units) {
          const parsed = parseBlock(u, channel, dateIso, postUrl);
          if (parsed) {
            channelJobs.push(parsed);
          }
        }
      }

      // Check for backwards pagination link
      const beforeMatch = res.html.match(/href="\/s\/[^\/]+\?before=(\d+)"/i);
      if (beforeMatch && oldestDateMs >= cutoffMs) {
        currentUrl = `https://t.me/s/${channel}?before=${beforeMatch[1]}`;
        pageCount++;
        await new Promise(r => setTimeout(r, 400));
      } else {
        break;
      }
    } catch (err) {
      console.warn(`[Scraper] Error scraping @${channel}: ${err.message}`);
      break;
    }
  }

  return channelJobs;
}

module.exports = { scrapeChannel };
