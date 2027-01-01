---
name: telegram-agent
description: Harvests, filters, and exports eligible 0-2 YOE recruiter leads from Telegram channels (MTProto default, zero Chrome usage) and syncs output to C:/firefox/recruiter-email-engine/output/.
---

# Telegram Agent

Run this skill inside `C:\firefox\telegram-recruiter-email-engine` to collect fresh tech recruiter leads from Telegram channels.

## Mandatory Rules
- Read `AGENTS.md` and `C:\mcp\shared-data\MISTAKES_LEDGER.md` first.
- **Does NOT send emails:** Only harvests, filters, and exports leads to `output/telegram_recruiter_leads.json` and syncs to `C:\firefox\recruiter-email-engine\output\`.
- **MTProto default (`--mtproto`):** Uses direct GramJS API (`.tg_session` + `.env`), zero Chrome usage / zero focus steal.
- **CDP fallback (`--cdp`):** Only use when explicitly requested or MTProto session is unavailable; verify `http://127.0.0.1:9222/json/version` first.
- **Strict rules:** `0-2 YOE`, `<= 72h` fail-closed, core stack match, hard exclusions enforced via `lib/experience_guard.cjs`.

## Workflow
1. Check `.tg_session` & `.env` exist (for `--mtproto`).
2. Run: `node index.cjs --mtproto --days 3`
3. Verify every exported lead in `output/telegram_recruiter_leads.json`:
   - Valid recruiter email (not candidate/commenter/no-reply)
   - `<= 72h` old, `0-2 YOE` (or range start `<= 2.5`), core stack match, no pure conflicting stack
   - Log any dropped borderline leads concisely
4. Sync verified leads to `C:\firefox\recruiter-email-engine\output\telegram_YYYY-MM-DD.json` (and `telegram_recruiter_leads.json`).
5. Trigger `intake-verify-agent` inside `C:\firefox\recruiter-email-engine` for live IMAP `[Gmail]/Sent Mail` (15d) check (never rely on local history alone).
6. Report clean, spaced server-log output: channels scanned, eligible count, IMAP fresh vs skipped, handoff path (no em-dashes, no AI fluff).
