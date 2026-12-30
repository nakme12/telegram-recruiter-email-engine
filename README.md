# Telegram Recruiter Email Engine

High-precision, standalone recruiter email & tech job harvester for Telegram hiring channels.

> **Scope:** This repo **only harvests, filters, and exports** leads to `output/telegram_recruiter_leads.json`. It does **not** send emails.

## How It Works (Pipeline)
1. **`index.cjs`** — CLI entrypoint; sets lookback cutoff (`--days`, default `3`), iterates `CHANNELS` in `config.cjs`, deduplicates by `email` / `applyLink`, and writes eligible 0–2 YOE direct-email leads to `output/telegram_recruiter_leads.json`.
2. **Scrapers (`lib/`):**
   - **`mtproto_scraper.cjs`** (`--mtproto`, recommended) — Direct Telegram User API via GramJS (`TG_API_ID`, `TG_API_HASH`, `TG_SESSION` / `.tg_session` + `.env`).
   - **`cdp_scraper.cjs`** (`--cdp`) — Connects to Brave/Chrome CDP (`http://127.0.0.1:9222`) on `web.telegram.org/k/` for logged-in channels.
   - **`telegram_scraper.cjs`** (default) — Public `https://t.me/s/<channel>` HTTPS fetcher with fail-closed date verification and `?before=` pagination.
3. **`lib/digest_splitter.cjs`** — Splits multi-job digest posts into individual job blocks.
4. **`lib/block_parser.cjs`** — Extracts `email`, `applyLink`, `company`, `role`, `experience`, `location`, and `isIndore`.
5. **`lib/experience_guard.cjs`** — Evaluates YOE & tech stack against `AGENTS.md` / `GEMINI.md` rules and categorizes into:
   - `ELIGIBLE_0_TO_2_YOE`
   - `REACH_OUT_3_TO_5_YOE`
   - `SENIOR_6_PLUS_YOE`
   - `NON_DEV_OR_IRRELEVANT`

## Usage
```bash
# Recommended: Direct Telegram MTProto API (past 3 days)
node index.cjs --mtproto --days 3

# Brave/Chrome CDP mode (requires --remote-debugging-port=9222)
node index.cjs --cdp --days 3

# Default public HTTPS preview mode
node index.cjs --days 3

# Run unit tests
npm test
```

## Automation
- **Local Windows Scheduler:** `scripts/run_scheduled.ps1` runs at `06:01 AM`, `03:01 PM`, and `09:01 PM IST` daily, syncs `telegram_recruiter_leads.json` and `telegram_YYYY-MM-DD.json` to `C:\firefox\recruiter-email-engine\output\`, logs to `logs/scheduled_scrape.log`, and commits/pushes changes.
- **GitHub Actions:** `.github/workflows/scrape.yml` runs `--mtproto` 3× daily and syncs to `nakme12/recruiter-email-engine` when `SYNC_GH_TOKEN` is set.

## Project Structure
```
telegram-recruiter-email-engine/
├── .github/workflows/scrape.yml # GitHub Actions MTProto workflow
├── config.cjs                   # Central configuration (channels, whitelist)
├── index.cjs                    # Standalone CLI entrypoint
├── package.json
├── README.md
├── lib/
│   ├── block_parser.cjs         # Metadata extractor (email, company, role, exp, loc)
│   ├── cdp_scraper.cjs          # Logged-in Telegram Web CDP scraper
│   ├── digest_splitter.cjs      # Multi-job digest splitter
│   ├── experience_guard.cjs     # Deterministic 3-flow YOE evaluator
│   ├── mtproto_scraper.cjs      # Direct GramJS MTProto scraper
│   └── telegram_scraper.cjs     # Public HTTPS fetcher + fail-closed date guard
├── scripts/
│   └── run_scheduled.ps1        # Local scheduled runner + sync + git push
└── test/
    └── run_tests.cjs            # Automated unit test suite (25 passing tests)
```
