# Grilling Session: YouTube Shorts Well-being Prototype

**Date:** 2026-05-04  
**Participants:** Vinayak Gupta + Claude  
**Goal:** Define MVP and implementation phases for a prototype that extends YouTube Shorts' well-being system by classifying user sessions as Mindful or Mindless.

---

## Context

YouTube Shorts has a built-in well-being system that is oriented around total watch time (daily limits, break reminders). This project extends that system by classifying _how_ a user scrolls — not just for how long — using behavioral signals like scroll rate and dwell time per video.

---

## All Decisions

### 1. Platform
**Choice: Next.js (web app)**

A standalone simulation of YouTube Shorts rather than integrating directly with the YouTube app or building a Chrome extension. This avoids ToS issues, API sandboxing, and gives full control over the tracking layer. The prototype runs in a browser, can be shared easily, and can be viewed on a phone browser for a near-native feel.

---

### 2. Data Source
**Choice: YouTube IFrame Player API + YouTube Data API v3 + custom behavioral tracking**

- **YouTube Data API v3** fetches real Shorts video IDs and metadata (title, channel, duration).
- **YouTube IFrame Player API** embeds and plays the actual videos (free, no key required — just a script embed).
- A **custom JavaScript tracking layer** on top of the embeds captures behavioral signals (timestamps, scroll events, etc.).

This gives real content stimulus with fully controlled instrumentation — the best of both worlds for a prototype.

**Setup note:** A Google Cloud API key with `youtube.data.readonly` scope is required for the Data API. Key must be stored in `.env.local` and never committed to git. Free quota: 10,000 units/day — more than sufficient for prototyping.

---

### 3. Mindful vs Mindless Definition
**Choice: Scroll rate + average dwell time (hybrid)**

Two primary signals per session:
1. **Scroll rate** — total videos scrolled ÷ session duration (videos/minute). High = mindless signal.
2. **Average dwell time** — percentage of each video's duration that was watched before scrolling away. Low = mindless signal.

Using both together avoids false positives: someone who watches 10 videos at 60s each (full completion) is not mindless even if their count is high.

---

### 4. Classification Algorithm
**Choice: 0–100 score, collapsed to binary label**

```
score = 0.5 × (normalized avg dwell %) + 0.5 × (1 − normalized scroll rate)
score < 50  → Mindless
score ≥ 50  → Mindful
```

The score is computed internally. The user only sees the binary label (Mindful / Mindless) at the break screen.

---

### 5. Session Boundary
**Choice: Aligned to YouTube's break reminder interval (default: 15 minutes)**

A session = the duration between break reminders, as configured by the user during onboarding. This mirrors YouTube's existing well-being primitive so the concept of a "session" is immediately interpretable to users who have already opted into 15-minute break chunks.

The break interval is user-configurable (15 min, 30 min, 45 min, 1 hour — matching Figma ONB-04 options).

---

### 6. Break Screen (Session Feedback)
**Choice: Show classification label + key metrics — no persistence, no self-report**

At the end of each session (break moment), display:
- Binary label: **Mindful** or **Mindless**
- Scroll rate (videos/min)
- Average dwell time (% of video duration watched)
- Quick Skips count (videos watched <5s)

No session history stored. Each break screen is ephemeral — shown in the moment, then gone.

---

### 7. Quick Skips Metric
**Choice: Option C — 5s fixed threshold for display, % duration for classification**

The designer's Figma stats screen already includes a **"Quick Skips"** card: _"Shorts you have skipped under 5s · 47/63"_. We align the prototype's displayed Quick Skips metric exactly to this definition (videos exited in under 5 seconds).

However, the **classification score** uses percentage-of-duration watched (not a fixed 5s cutoff), because a 60-second Short skipped at 4s is very different from a 10-second Short skipped at 4s — the ratio is more semantically meaningful.

- **Display metric:** Quick Skips = videos where watch time < 5s (matches Figma)
- **Classification engine:** Avg % of video duration watched per session

---

### 8. Session History
**Choice: Ephemeral only (Phase 1)**

No localStorage, no database. The classification and metrics are shown at the break screen and not persisted. This eliminates backend complexity and lets the prototype focus on the core classification loop.

Session history (localStorage → database) is deferred to Phase 3.

---

### 9. Swipe Pattern Signals
**Choice: Deferred to Phase 2**

Original brief mentioned swipe patterns (scroll velocity, direction changes, time-to-first-scroll, burst detection) as a classification signal. These are deferred because:
- Scroll rate + dwell time are already strong Phase 1 signals
- Swipe gesture instrumentation adds scope without validating the core concept first
- Phase 1 proves the classification is meaningful; Phase 2 enriches it

---

### 10. Designer Collaboration
**Figma file:** [YouTube Balance](https://www.figma.com/design/Vu2hIqNitutr24HvrUbaFH/YouTube-Balance)

Designs exist and use a dark YouTube-branded theme. Key screens designed:

| Screen | ID | Notes |
|---|---|---|
| ONB-01 / Feature Intro | `1:1116` | App intro — benefits overview, Get Started CTA |
| ONB-02 / Goal Setting | `1:1158` | Daily Shorts limit picker (15m, 30m, 45m, 1h, 2h) |
| ONB-03.1 / Check-in Windows | `198:725` | Time-of-day check-in configuration |
| ONB-04 / Break Reminder | `115:441` | Break interval picker (15m default, red Done CTA) |
| ONB-05 / All Set | `133:549` | Onboarding completion screen |
| Home Screen-01 | `146:451` | Dashboard: bar chart, reminders, daily limits |
| Home Screen-02 / Stats | `243:986` | Daily/Weekly/Monthly tabs, Quick Skips card |

**Not yet designed (new additions):**
- The Shorts feed simulation screen
- The break screen showing Mindful/Mindless classification

These will be implemented to match the design language (dark background `#0F0F0F`, white text, YouTube red `#FF0000` for CTAs, blue `#3EA6FF` for toggles/links).

---

## Implementation Phases

### Phase 1 — Functional Core (MVP)

1. Next.js + TypeScript + Tailwind project scaffold
2. Simplified onboarding flow (Figma ONB-01 → ONB-04): feature intro + break interval picker
3. YouTube Data API v3 integration → fetch real Shorts video IDs
4. YouTube IFrame Player API → embed and play real videos in vertical feed
5. Vertical scroll feed UI (dark theme, YouTube-like — full viewport per video)
6. Behavioral tracking layer:
   - Record video start time, end time, and video duration per video
   - Count scroll events
   - Track quick skips (< 5s)
7. 15-minute session timer (driven by the break interval from onboarding)
8. Break screen: Mindful/Mindless label + scroll rate + avg dwell % + quick skips count

**Deliverable:** A working prototype where a user can watch real YouTube Shorts for 15 minutes and receive a Mindful/Mindless classification at the break.

---

### Phase 2 — Enriched Signals

1. Swipe velocity tracking (pixels/ms on touch/pointer events)
2. Scroll direction change detection (going back up to rewatch)
3. Time-to-first-scroll per video
4. Swipe pattern signals incorporated into the classification score (weighted blend)
5. Dashboard / stats screen (Figma Home Screen-02): Daily/Weekly/Monthly, bar chart, Quick Skips card

---

### Phase 3 — Persistence & Polish

1. localStorage session history (last 10 sessions)
2. Check-in windows onboarding step (Figma ONB-03)
3. Session trend view: mindfulness ratio over time
4. Mobile-optimized layout (touch events, viewport units)
5. Upgrade path: localStorage schema maps to a Next.js API + database if needed

---

## Key Design Rationale

| Decision | Why |
|---|---|
| Simulation over real YouTube | Full control of tracking layer without ToS issues |
| Next.js over React | Built-in API routes for future server-side needs, easy sharing |
| Binary label over 3-state | Simpler to interpret; score computed internally for precision |
| 15-min session = break interval | Anchors to existing YouTube primitive users already understand |
| Ephemeral Phase 1 | Eliminates backend, lets prototype prove the concept fast |
| % duration over fixed threshold | More meaningful across varying Shorts lengths (10s vs 60s) |
| Quick Skips aligned to Figma | Ensures prototype metric matches designer's stats card definition |
