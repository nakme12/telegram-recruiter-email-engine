# PROJECT RULES & IRONCLAD CONSTRAINTS: AUTONOMOUS APPLY & OUTREACH ENGINE

> [!IMPORTANT]
> These rules are mandatory, permanent, and must NEVER be violated or bypassed in any session, under any circumstances.

---

## 1. Candidate Profile & Target Roles
* **Candidate:** Pratik Patidar (Indore, Madhya Pradesh)
* **Candidate Status:** Immediate Joiner | Open to Relocate | 0 Days Notice (Immediate Joiner; if dropdown lacks 0/Immediate, select minimal option)
* **Experience Tier:** 0–2 YOE (Fresher, Associate, Junior, SDE-1)
* **Core Tech Stack:** React.js, Next.js, TypeScript, JavaScript, Node.js, Express, Tailwind CSS, Redux, Frontend-heavy Full Stack.
* **Location Priority:** Pan-India (All India / Any Location in India / Remote, Indore top priority for local match).

### Hard Exclusions (Strict Reject):
* **Senior / Lead / Architect Roles:** > 2 YOE, Senior, Lead, Staff, Principal, Architect, Manager, SDE-2, SDE-3.
* **Non-Web / Conflicting Stacks:** Pure Java Backend, Spring Boot, Hibernate, C# / .NET / ASP.NET, Angular, Python Backend (Django/Flask), PHP, Laravel, WordPress, Salesforce / Apex, SAP / ABAP, SCADA, PLC.
* **Mobile / QA / Other:** Android, iOS, Flutter, React Native, QA / Testing / Automation, DevOps / SRE, IT Admin, Sales, Graphics Designer, Telecaller.

---

## 2. Strict Date Freshness Rule (MAX 3 DAYS / <= 72 HOURS)
* **Zero Tolerance for Old Postings:** The candidate must ONLY be applied to jobs posted within the last 3 days (0, 1, 2, or 3 days old).
* **Fail-Closed Architecture:** If date cannot be verified with 100% certainty from API, URL, or DOM text, **DISCARD BY DEFAULT**. Never silently fallback to "Recently Posted" or assume fresh.

---

## 3. Deep Live JD Tech Stack Audit
* Never rely on job title alone. Recruiters put generic or masked titles (e.g. "Frontend Developer (AI)" requiring .NET).
* Always inspect the full live Job Description (JD) text before submitting.
* Must match at least one candidate core skill (`React`, `Next`, `TypeScript`, `JavaScript`, `Node`, `Tailwind`, `Redux`, `Frontend`, `Full Stack`).
* Must DISCARD immediately on any hard-banned keyword using word-boundary regex (`\b`).

---

## 4. Live Proof & Zero Phantom Logging
* A job or outreach email is ONLY recorded in database/logs if:
  1. Live DOM or network confirms success (e.g. "Applied", "Application sent", "Undo ·", or Gmail Sent folder DOM physical match).
* External site redirects ("Apply on company site") must **NEVER** be counted in direct applied numbers; save them to `data/external_leads.json`.

---

## 5. Lightweight Resume Compliance (< 500 KB)
* All resume uploads and attachments must use canonical optimized PDFs from `C:\mcp\shared-data\resumes\`:
  - `Pratik_Patidar_Resume_Full_Stack_Developer.pdf` (85 KB)
  - `Pratik_Patidar_Resume_Frontend_Engineer.pdf` (171 KB)
* Never attach unoptimized heavy PDFs (> 2 MB) that trigger upload timeouts or portal rejection.

---

## 6. Shared Mistakes Ledger Protocol (Mandatory on Every Session)
* On startup, ALWAYS read `C:\mcp\shared-data\MISTAKES_LEDGER.md`.
* If you discover ANY new portal-specific trap, selector failure, button transition bug, anti-bot challenge, or pagination flaw:
  - **IMMEDIATELY APPEND** it to `C:\mcp\shared-data\MISTAKES_LEDGER.md` under `### 🔴 Blunder #X`.
  - Save the file so that all other autonomous agents in `C:\mcp` inherit that knowledge automatically.

---

## 7. Mandatory 15-Day Recruiter Cooldown Verification (Rule 15D)
* **Zero Duplicate Harassment:** Before any recruiter email is queued or dispatched, applied email history MUST be queried.
* If an email was sent to that recipient within the last 15 days (`Date.now() - sentTime <= 15 * 86400 * 1000`), the lead **MUST BE SKIPPED IMMEDIATELY**.

---

## 8. Single Source of Truth: Canonical Email Templates
* All outreach MUST strictly use the three canonical developer bodies with immediate joiner & open to relocate status:
  - **MERN Roles:**
    > *"Hi {{Company}} Team,\n\nSaw your opening for {{Role}} and wanted to reach out.\n\nI'm a MERN Stack Developer with around 2 years of experience, mainly working with React.js, Next.js, Node.js, Express.js, NestJS, MongoDB, TypeScript, and REST APIs, along with hands-on experience in LLM integrations and AI agent workflows (MCP, tool calling, and RAG). I focus on building scalable full-stack architectures and production-grade applications.\n\nI'm based in Indore, open to relocate, and an immediate joiner. I would be glad to discuss the opportunity further.\n\nI've attached my updated resume for your review.\n\nLinkedIn: https://www.linkedin.com/in/pratik-patidar\nPortfolio: https://pratik-portfolio-nine-orcin.vercel.app\n\nThanks & Regards,\nPratik Patidar\npratikpatidar7990@gmail.com\n+91 82696 47990"*
  - **Frontend / React Roles:**
    > *"Hi {{Company}} Team,\n\nSaw your opening for {{Role}} and wanted to reach out.\n\nI'm a Frontend Developer with around 2 years of experience, mainly working with React.js, Next.js, TypeScript, Redux Toolkit, Tailwind CSS, and REST APIs, along with hands-on experience integrating AI features and interactive web interfaces. I focus on building responsive, high-performance, and pixel-perfect applications.\n\nI'm based in Indore, open to relocate, and an immediate joiner. I would be glad to discuss the opportunity further.\n\nI've attached my updated resume for your review.\n\nLinkedIn: https://www.linkedin.com/in/pratik-patidar\nPortfolio: https://pratik-portfolio-nine-orcin.vercel.app\n\nThanks & Regards,\nPratik Patidar\npratikpatidar7990@gmail.com\n+91 82696 47990"*
  - **Full Stack / Node.js Roles:**
    > *"Hi {{Company}} Team,\n\nSaw your opening for {{Role}} and wanted to reach out.\n\nI'm a Full Stack Developer with around 2 years of experience, mainly working with Node.js, Express.js, NestJS, React.js, Next.js, MongoDB, TypeScript, and REST APIs, along with hands-on experience in LLM integrations and AI agent workflows (MCP, tool calling, and RAG). I focus on building scalable backend architectures and full-stack production systems.\n\nI'm based in Indore, open to relocate, and an immediate joiner. I would be glad to discuss the opportunity further.\n\nI've attached my updated resume for your review.\n\nLinkedIn: https://www.linkedin.com/in/pratik-patidar\nPortfolio: https://pratik-portfolio-nine-orcin.vercel.app\n\nThanks & Regards,\nPratik Patidar\npratikpatidar7990@gmail.com\n+91 82696 47990"*

---

## 9. Permanence
* Any session or agent working in this repo must adhere to these rules without exception.
* Never rush. Accuracy, fail-closed safety, and genuine candidate protection always supersede speed.
