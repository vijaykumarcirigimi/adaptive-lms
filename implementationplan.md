# Railway Infrastructure — Implementation Plan

**Project:** Edstellar Adaptive LMS (Next.js 14, App Router, TypeScript)  
**Goal:** Wire up Railway hosting, OpenRouter LLM gateway, and all supporting services  
**Date:** 2026-05-05

---

## Pre-flight Findings

Checked the repo before planning. Key facts that affect the tasks below:

| Item | Finding | Impact |
|---|---|---|
| `next.config.mjs` | Empty config `{}` — no `output` set | Must add `output: "standalone"` (Task 5) |
| `package.json` | `@ai-sdk/openai` is **not installed** | Must install before Task 4 — it is strictly necessary |
| `src/app/` | Exists — App Router confirmed | Health check route goes in `src/app/api/health/route.ts` |
| `src/lib/` | Does **not** exist | Create `src/lib/llm.ts` (Task 4) — directory must be created |
| `railway.toml` | Does not exist | Create in project root (Task 1) |
| `.env.example` | Does not exist | Create in project root (Task 3) |
| `RAILWAY_SETUP.md` | Does not exist | Create in project root (Task 6) |

---

## Execution Order

Tasks 1, 2, 3 are fully independent — do them in any order or in parallel.  
Task 4 depends on the package install step below.  
Task 5 is a file edit — independent.  
Task 6 is documentation — do last (depends on knowing the full env var list from Task 3).

```
[Package install] ──▶ [Task 4: lib/llm.ts]
[Task 1: railway.toml]   ─┐
[Task 2: /api/health]     ├─▶ independent, no deps
[Task 3: .env.example]    ─┘
[Task 5: next.config.mjs] ─▶ independent edit
[Task 6: RAILWAY_SETUP.md] ─▶ do after Task 3 (needs full env var list)
```

---

## Step 0 — Install Required Package

`@ai-sdk/openai` is not in `package.json`. It is required for `lib/llm.ts`.
Run this before Task 4:

```bash
npm install @ai-sdk/openai
```

This is the only package install in this entire plan.

---

## Task 1 — Create `railway.toml`

**File:** `railway.toml` (project root, next to `package.json`)

```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm run start"
healthcheckPath = "/api/health"
restartPolicyType = "on_failure"
```

**Why `nixpacks`:** Railway auto-detects Next.js with Nixpacks — no Dockerfile
needed. It reads `package.json`, installs deps, runs `next build`, then starts
with `npm run start`.

**Why health check:** Railway pings `/api/health` to determine if the container
is ready and to detect crashes. Without it, Railway falls back to TCP port checks
only.

---

## Task 2 — Create Health Check Endpoint

**File:** `src/app/api/health/route.ts`

```ts
export async function GET() {
  return Response.json({ status: "ok", timestamp: new Date().toISOString() });
}
```

**Rules:**
- No auth
- No DB call
- No external service call
- Must always return 200 — Railway marks the service unhealthy if this fails

---

## Task 3 — Create `.env.example`

**File:** `.env.example` (project root)  
**Rule:** Placeholder values only — safe to commit to git.

```bash
# ─── OpenRouter ────────────────────────────────────────────────────────────────
OPENROUTER_API_KEY=

# Model routing — change these in Railway dashboard without redeploying
LLM_EXPLAIN_MODEL=deepseek/deepseek-chat
LLM_BRIDGE_MODEL=deepseek/deepseek-chat
LLM_COACH_MODEL=deepseek/deepseek-chat
LLM_PLAN_MODEL=deepseek/deepseek-chat

# ─── Supabase ──────────────────────────────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# ─── Upstash Redis ─────────────────────────────────────────────────────────────
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# ─── Trigger.dev ───────────────────────────────────────────────────────────────
TRIGGER_API_KEY=
TRIGGER_API_URL=https://api.trigger.dev

# ─── Resend ────────────────────────────────────────────────────────────────────
RESEND_API_KEY=

# ─── PostHog ───────────────────────────────────────────────────────────────────
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# ─── OneSignal ─────────────────────────────────────────────────────────────────
ONESIGNAL_APP_ID=
ONESIGNAL_API_KEY=

# ─── App ───────────────────────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL=https://your-railway-domain.up.railway.app
NODE_ENV=production
```

**Also add `.env.local` to `.gitignore`** if not already there — that is where
real values live locally. `.env.example` is committed; `.env.local` is not.

---

## Task 4 — Create `src/lib/llm.ts`

**Depends on:** Step 0 (package install)  
**File:** `src/lib/llm.ts` — create the `src/lib/` directory if it does not exist

```ts
import { createOpenAI } from "@ai-sdk/openai";

export const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const LLM_MODELS = {
  explain:   process.env.LLM_EXPLAIN_MODEL ?? "deepseek/deepseek-chat",
  bridge:    process.env.LLM_BRIDGE_MODEL  ?? "deepseek/deepseek-chat",
  coach:     process.env.LLM_COACH_MODEL   ?? "deepseek/deepseek-chat",
  studyPlan: process.env.LLM_PLAN_MODEL    ?? "deepseek/deepseek-chat",
} as const;

// paste PRINCE2 knowledge base context here
export const PRINCE2_SYSTEM_PROMPT = `You are an expert PRINCE2 Practitioner tutor.`;
```

**How API routes consume this:**

```ts
// Example: src/app/api/explain/route.ts
import { streamText } from "ai";
import { openrouter, LLM_MODELS, PRINCE2_SYSTEM_PROMPT } from "@/lib/llm";

export async function POST(req: Request) {
  const { cardContext, learnerLevel } = await req.json();
  const result = await streamText({
    model: openrouter(LLM_MODELS.explain),
    system: PRINCE2_SYSTEM_PROMPT,
    prompt: `Explain this concept at ${learnerLevel} level: ${cardContext}`,
  });
  return result.toDataStreamResponse();
}
```

**Model switching:** To upgrade the explain route to Claude, set in Railway:
```
LLM_EXPLAIN_MODEL=anthropic/claude-sonnet-4-6
```
No code change. No redeploy needed — Railway injects the new value on next
container restart (or force a redeploy to pick it up immediately).

---

## Task 5 — Update `next.config.mjs`

**File:** `next.config.mjs` (project root)

**Current state:**
```js
/** @type {import('next').NextConfig} */
const nextConfig = {}
export default nextConfig
```

**Updated state:**
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
};
export default nextConfig;
```

**Why `standalone`:** Railway runs the app as a Node.js process. The standalone
output mode copies only the files needed to run the server into `.next/standalone/`,
reducing the container image size significantly. Without it, Railway still works
but the image is heavier.

**Verify:** No `output: "export"` anywhere — that would generate a static site
with no server, which breaks all `/api/*` routes.

---

## Task 6 — Create `RAILWAY_SETUP.md`

**File:** `RAILWAY_SETUP.md` (project root)

```markdown
# Railway Deployment Setup

## One-time Dashboard Setup (do after first git push)

**Step 1** — Go to railway.app → New Project → Deploy from GitHub repo  
**Step 2** — Select this repo and the `main` branch  
**Step 3** — Railway detects Next.js via Nixpacks automatically. Confirm:
  - Builder: Nixpacks
  - Start command: `npm run start`
  - Health check path: `/api/health`

**Step 4** — Add environment variables (Settings → Variables):
Copy every key from `.env.example` and fill in real values.
Get values from each service's dashboard:
  - OpenRouter: openrouter.ai → Keys
  - Supabase: project → Settings → API
  - Upstash: console.upstash.com → Redis → REST API
  - Trigger.dev: cloud.trigger.dev → API Keys
  - Resend: resend.com → API Keys
  - PostHog: app.posthog.com → Project → Settings
  - OneSignal: app.onesignal.com → Settings → Keys & IDs

**Step 5** — Note your Railway domain: `<project>.up.railway.app`

**Step 6** — Cloudflare DNS (if using a custom domain):
  - Add a CNAME record pointing your domain to the Railway domain
  - Set Proxy status: Proxied (orange cloud on)
  - SSL/TLS mode: Full (not Flexible)

**Step 7** — Update `NEXT_PUBLIC_APP_URL` in Railway env vars to your
  final domain (custom domain or *.up.railway.app)

**Step 8** — Trigger a manual redeploy: Deployments → Redeploy
  (ensures all env vars are picked up cleanly)

**Step 9** — Verify: `curl https://<your-domain>/api/health`
  Expected response: `{"status":"ok","timestamp":"..."}`

---

## Switching LLM Models (no redeploy required)

All LLM routes read their model from an environment variable.
To upgrade a route, change its variable in Railway → Variables, then
either wait for next deploy or force a restart.

| Route | Variable | Default | Upgrade options |
|---|---|---|---|
| `/api/explain` | `LLM_EXPLAIN_MODEL` | `deepseek/deepseek-chat` | `anthropic/claude-sonnet-4-6` |
| `/api/bridge` | `LLM_BRIDGE_MODEL` | `deepseek/deepseek-chat` | `anthropic/claude-sonnet-4-6` |
| `/api/coach` | `LLM_COACH_MODEL` | `deepseek/deepseek-chat` | `openai/gpt-4o` |
| `/api/study-plan` | `LLM_PLAN_MODEL` | `deepseek/deepseek-chat` | `google/gemini-pro-1.5` |

Full list of valid OpenRouter model IDs: openrouter.ai/models

---

## Redeployment Triggers

Railway auto-redeploys on every push to `main`.
Manual redeploy: Railway dashboard → Deployments → Redeploy latest.
Environment variable changes do NOT auto-redeploy — trigger manually after
bulk var updates.
```

---

## Verification Checklist

Run these after all tasks are complete to confirm everything is wired:

- [ ] `railway.toml` exists in project root
- [ ] `npm run build` completes locally without error (tests `output: "standalone"`)
- [ ] `src/app/api/health/route.ts` exists and returns `{ status: "ok" }`
- [ ] `.env.example` committed to git with all vars listed (no real values)
- [ ] `.env.local` is in `.gitignore` (real values go here locally)
- [ ] `src/lib/llm.ts` exists, imports from `@ai-sdk/openai`, exports `openrouter` + `LLM_MODELS`
- [ ] `next.config.mjs` has `output: "standalone"` and no `output: "export"`
- [ ] `RAILWAY_SETUP.md` exists in project root
- [ ] `@ai-sdk/openai` appears in `package.json` dependencies after Step 0

---

## Files Created / Modified by This Plan

| Action | File |
|---|---|
| Create | `railway.toml` |
| Create | `src/app/api/health/route.ts` |
| Create | `.env.example` |
| Create | `src/lib/llm.ts` |
| Create | `RAILWAY_SETUP.md` |
| Edit | `next.config.mjs` — add `output: "standalone"` |
| Edit | `package.json` — `@ai-sdk/openai` added via npm install |

No existing page or component files are modified. No Dockerfile is created.
