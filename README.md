# 📡 Telegram Recruiter Email Engine

High-precision, standalone recruiter email & tech job harvester for Telegram hiring channels.

> **Scope:** This repo **only harvests, filters, and exports** leads to `output/telegram_recruiter_leads.json`. It does **not** send emails.

## 🔄 How It Works (Pipeline)
1. **`index.cjs`** — CLI entrypoint; sets lookback cutoff (`--days`, default `3`), iterates `CHANNELS` in `config.cjs`, deduplicates by `email` / `applyLink`, and writes `output/telegram_recruiter_leads.json`.
2. **`lib/telegram_scraper.cjs`** — Fetches `https://t.me/s/<channel>` with backward pagination (`?before=...`) up to the lookback cutoff.
   - *Note for Agents:* Channels without a public `t.me/s/` preview (e.g. `@merntech`) return `0` via HTTP; use Brave CDP (`http://127.0.0.1:9222` on `web.telegram.org`) for logged-in-only channels.
3. **`lib/digest_splitter.cjs`** — Splits multi-job digest posts (`1️⃣`, `2️⃣`, dividers) into individual job blocks.
4. **`lib/block_parser.cjs`** — Extracts `email`, `applyLink`, `company`, `role`, `experience`, `location`, and `isIndore`.
5. **`lib/experience_guard.cjs`** — Evaluates YOE & tech stack against `AGENTS.md` / `GEMINI.md` rules and categorizes into:
   - `ELIGIBLE_0_TO_2_YOE`
   - `REACH_OUT_3_TO_5_YOE`
   - `SENIOR_6_PLUS_YOE`
   - `NON_DEV_OR_IRRELEVANT`

## 📦 Usage
```bash
# Run harvest for past 3 days (default)
node index.cjs

# Run harvest for past 7 days
node index.cjs --days 7

# Run unit tests
npm test
```

## 📂 Project Structure
```
telegram-recruiter-email-engine/
├── config.cjs                   # Central configuration (channels, whitelist)
├── index.cjs                    # Standalone CLI entrypoint
├── package.json
├── README.md
├── lib/
│   ├── block_parser.cjs         # Metadata extractor (email, company, role, exp, loc)
│   ├── digest_splitter.cjs      # Multi-job digest splitter
│   ├── experience_guard.cjs     # Deterministic 3-flow YOE evaluator
│   └── telegram_scraper.cjs     # HTTPS fetcher with backward pagination
└── test/
    └── run_tests.cjs            # Automated unit test suite (13 passing tests)
```
