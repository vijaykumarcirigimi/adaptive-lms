# Adaptive LMS Plan — AI-Powered Tool Personalisation
**Scope:** How the LMS becomes an adaptive system to serve AI-powered tools across all courses  
**Primary example:** Adaptive Flashcard System (PRINCE2® Practitioner)  
**Applies to:** Any course with `category: "ai"` features in the package data

---

## 1. The Core Problem This Solves

Most LMS platforms treat every learner identically. A career switcher with no PM background
gets the same flashcard sequence as a senior PM who already passed PMP. Both experience the
same friction: one is overwhelmed, the other is bored. Neither reaches exam readiness fast.

The adaptive layer fixes this by making every AI-powered tool ask:

> "Who is this learner, what do they already know, how do they learn, and what does
> their exam gap look like right now?"

Then the tool responds differently — not just in content, but in pace, complexity, format,
and the emotional framing of feedback.

---

## 2. User Background Data Model

Everything adaptive flows from this data. It is collected in three phases.

### Phase 1 — Onboarding Profile (collected once at enrolment)

```
UserProfile {
  // Identity
  id:               string
  courseSlug:       string          // e.g. "prince2-practitioner"
  enrolledTier:     "bronze" | "silver" | "gold"
  enrolledAt:       timestamp

  // Professional background
  currentRole:      string          // e.g. "IT Project Manager"
  yearsExperience:  number          // in PM / relevant domain
  industry:         string          // e.g. "Healthcare", "Banking", "Construction"
  priorCerts:       string[]        // e.g. ["PMP", "PRINCE2 Foundation", "CAPM"]

  // Exam intent
  targetExamDate:   date
  studyHoursPerDay: number          // self-declared: 0.5 / 1 / 2 / 3+
  priorAttempts:    number          // how many times they've attempted this exam before

  // Learning preferences (optional — inferred if skipped)
  preferredFormat:  "visual" | "text" | "scenario" | "mixed"
  learningPace:     "fast" | "steady" | "slow"
}
```

### Phase 2 — Diagnostic Assessment (first 10 minutes in LMS)

A 15-question adaptive diagnostic (not a mock exam — a knowledge mapping tool):

```
DiagnosticResult {
  completedAt:    timestamp
  topicScores: {
    [topicKey: string]: {
      score:       number   // 0–100
      confidence:  number   // 0–100 (self-rated per question)
      timeSpent:   number   // seconds per question (speed = confidence signal)
    }
  }
  // e.g. topicScores["7-practices.risk"] = { score: 45, confidence: 30, timeSpent: 42 }

  inferredKnowledge: "novice" | "intermediate" | "advanced"
  knowledgeGaps:     string[]   // topic keys ranked by urgency
  strengths:         string[]   // topic keys already strong
}
```

### Phase 3 — Continuous Learning Signal (real-time, session by session)

```
LearnerActivity {
  // Per flashcard / tool interaction
  cardId:           string
  answeredAt:       timestamp
  isCorrect:        boolean
  responseTime:     number     // ms
  confidenceRating: 1 | 2 | 3 | 4 | 5   // learner self-rates after each card
  reviewCount:      number     // times this card has been shown

  // Session level
  sessionDate:      date
  sessionDuration:  number     // minutes
  cardsCompleted:   number
  averageScore:     number
  streakDays:       number

  // Derived signals
  forgettingCurve:  number     // predicted recall % at next session
  retentionScore:   number     // rolling 7-day retention rate
}
```

---

## 3. The Adaptive Engine — How It Works

The engine is a pipeline of four stages that run before every tool session.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        ADAPTIVE ENGINE PIPELINE                         │
└─────────────────────────────────────────────────────────────────────────┘

  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
  │  Stage 1     │    │  Stage 2     │    │  Stage 3     │    │  Stage 4     │
  │  PROFILE     │───▶│  DIAGNOSE    │───▶│  PERSONALISE │───▶│  SERVE       │
  │  INGESTION   │    │  GAPS        │    │  PARAMETERS  │    │  TOOL        │
  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
         │                   │                   │                   │
   Reads user          Computes current     Sets tool config    Tool renders
   background +        knowledge gap        for this session    personalised
   activity log        vs exam standard     (pace, depth,       experience
                                            format, focus)


Stage 1 — Profile Ingestion
  Input:  UserProfile + DiagnosticResult + LearnerActivity[]
  Output: LearnerSnapshot {
    knowledgeLevel:   "novice" | "intermediate" | "advanced"
    weakTopics:       string[]     // sorted by exam weight × gap size
    strongTopics:     string[]
    retentionRisk:    string[]     // topics due for review (spaced repetition)
    daysToExam:       number
    studyVelocity:    "behind" | "on_track" | "ahead"
    learningStyle:    "visual" | "text" | "scenario"
  }

Stage 2 — Gap Diagnosis
  Input:  LearnerSnapshot
  Output: GapMatrix {
    criticalGaps:     TopicGap[]   // score < 50, high exam weight
    moderateGaps:     TopicGap[]   // score 50–70
    reviewDue:        TopicGap[]   // score > 70 but last seen > N days
    masteredTopics:   string[]     // score > 85, reviewed in last 3 days
  }

Stage 3 — Personalise Parameters
  Input:  GapMatrix + UserProfile
  Output: SessionConfig {
    cardCount:        number       // 10–40 based on session time
    difficultyBias:   number       // 0=easy-heavy, 1=hard-heavy
    topicWeighting:   Record<string, number>   // % of cards per topic
    formatMix:        { definition: %, scenario: %, application: % }
    feedbackStyle:    "brief" | "detailed" | "coaching"
    paceMode:         "timed" | "relaxed"
  }

Stage 4 — Serve Tool
  Input:  SessionConfig
  Output: Personalised tool session — unique to this learner, this moment
```

---

## 4. The Forgetting Curve & Spaced Repetition Logic

The single most important adaptive mechanism for flashcards.

```
SPACED REPETITION SCHEDULE

After each card review, the engine calculates next_review_date:

  Correct + High confidence  →  interval × 2.5   (learning well, space out)
  Correct + Low confidence   →  interval × 1.3   (know it but shaky, review soon)
  Incorrect + Any            →  interval = 1 day  (reset, show tomorrow)
  Not answered (skipped)     →  interval = 2 days (treat as uncertain)

Initial interval = 1 day for all new cards.
Maximum interval = 21 days (exam proximity gates this further).

EXAM PROXIMITY GATE:
  If daysToExam < 14: cap max_interval at 7 days (no card goes cold before exam)
  If daysToExam < 7:  cap max_interval at 3 days (everything stays hot)
  If daysToExam < 3:  force review all cards flagged < 80% confidence
```

---

## 5. Process Flow — From Enrolment to Adaptive Session

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  USER JOURNEY FLOW                                                                      │
└─────────────────────────────────────────────────────────────────────────────────────────┘

  DAY 0 — ENROLMENT

  User lands on /lms/prince2-practitioner
        │
        ▼
  ┌─────────────────────────────────────────────────────────┐
  │  WELCOME MODAL — "Tell us about yourself"               │
  │                                                         │
  │  Q1. What is your current role?          [dropdown]     │
  │  Q2. Years in project management?        [slider]       │
  │  Q3. Certifications held?                [multi-select] │
  │  Q4. When is your exam?                  [date picker]  │
  │  Q5. How many hours can you study daily? [radio: 1/2/3] │
  │                                                         │
  │  [Skip → I'll set this later]  [Continue →]            │
  └─────────────────────────────────────────────────────────┘
        │
        ▼
  ┌─────────────────────────────────────────────────────────┐
  │  DIAGNOSTIC — "Quick knowledge map (10 min)"            │
  │                                                         │
  │  15 adaptive questions across PRINCE2 topic areas.      │
  │  Questions get harder/easier based on your answers.     │
  │  No score shown — this maps gaps, not grades you.       │
  └─────────────────────────────────────────────────────────┘
        │
        ▼
  ┌─────────────────────────────────────────────────────────┐
  │  PERSONALISED DASHBOARD UNLOCKED                        │
  │                                                         │
  │  "Your LMS is now tailored to you."                     │
  │  ─ AI study planner: personalised to Mar 15 exam        │
  │  ─ Flashcards: starting with your 3 weakest topics      │
  │  ─ Gap report: 4 critical gaps identified               │
  └─────────────────────────────────────────────────────────┘
        │
        ▼
  EVERY SUBSEQUENT SESSION

  User opens Adaptive Flashcard System
        │
        ▼
  Engine runs pipeline (Stage 1 → 4, ~200ms)
        │
        ▼
  Session rendered with:
  ─ Topic mix personalised to current gaps
  ─ Card format matched to learning style
  ─ Difficulty calibrated to current score
  ─ Spaced repetition schedule applied
        │
        ▼
  User completes session (10–40 cards)
        │
        ▼
  Activity logged → Engine updates LearnerSnapshot
        │
        ▼
  Session summary shown (score, improvement, next session hint)
        │
        ▼
  Forgetting curve scheduled for each card reviewed
        │
        ▼
  LMS nudge: push notification / email at optimal review time
```

---

## 6. UI Samples — Process Flow Screens

### Screen A — Onboarding Profile Modal

```
╔══════════════════════════════════════════════════════════════════════╗
║  ★ PRINCE2® Practitioner                              Step 1 of 2   ║
║  Let's personalise your learning path                               ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  Your current role                                                   ║
║  ┌────────────────────────────────────────────────────────────┐     ║
║  │ Project Manager                                        ▼   │     ║
║  └────────────────────────────────────────────────────────────┘     ║
║                                                                      ║
║  Years in project management                                         ║
║  ○ 0–1   ○ 2–3   ● 4–6   ○ 7–10   ○ 10+                          ║
║                                                                      ║
║  Certifications you hold (select all)                               ║
║  ☑ PRINCE2® Foundation   ☐ PMP   ☐ CAPM   ☐ Agile/Scrum          ║
║  ☐ ITIL   ☐ None of the above                                       ║
║                                                                      ║
║  Target exam date                                                    ║
║  ┌──────────────────────┐                                            ║
║  │  March 15, 2026      │                                            ║
║  └──────────────────────┘   64 days away                            ║
║                                                                      ║
║  Daily study time available                                          ║
║  ○ 30 min   ● 1 hour   ○ 2 hours   ○ 3+ hours                     ║
║                                                                      ║
║  [Skip for now]                        [Build my study plan →]      ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

### Screen B — Diagnostic Knowledge Map

```
╔══════════════════════════════════════════════════════════════════════╗
║  Quick Knowledge Map                              Question 7 of 15  ║
║  ████████████░░░░░░░░░░░░  47%                                      ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  A project is in Stage 3. The PM discovers the stage will           ║
║  exceed the agreed cost tolerance by 12%. What should happen?       ║
║                                                                      ║
║  A  Raise an Exception Report to the Project Board                  ║
║  B  Adjust the Stage Plan and continue                              ║
║  C  Request a Change Authority decision                             ║
║  D  Issue a Work Package amendment to the team                      ║
║                                                                      ║
║  ─────────────────────────────────────────────────────────────────  ║
║  How confident are you in this answer?                               ║
║  1 (Guessing)  ○  ○  ○  ○  ○  5 (Certain)                         ║
║                                                                      ║
║  [← Back]                                           [Submit →]      ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

### Screen C — Personalised Dashboard Banner (post-diagnostic)

```
╔══════════════════════════════════════════════════════════════════════╗
║  ★ Your learning path is ready                                      ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  KNOWLEDGE MAP                                                       ║
║  ┌──────────────────────────────────────────────────────────────┐   ║
║  │  Business Case    ████████░░  78%  ✓ Strong                  │   ║
║  │  Organisation     ██████░░░░  62%  ▲ Moderate gap            │   ║
║  │  Quality          ████░░░░░░  44%  ✗ Critical gap            │   ║
║  │  Plans            █████░░░░░  53%  ▲ Moderate gap            │   ║
║  │  Risk             ███░░░░░░░  34%  ✗ Critical gap            │   ║
║  │  Change           █████████░  88%  ✓ Strong                  │   ║
║  │  Progress         ██████░░░░  61%  ▲ Moderate gap            │   ║
║  └──────────────────────────────────────────────────────────────┘   ║
║                                                                      ║
║  RECOMMENDED FIRST SESSION                                           ║
║  Start with Risk cards (34%) — 15 cards, ~12 min                   ║
║                                               [Start now →]         ║
║                                                                      ║
║  Study plan: 1 hr/day → On track for Mar 15 exam                   ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

### Screen D — Adaptive Flashcard Session (in-session view)

```
╔══════════════════════════════════════════════════════════════════════╗
║  Adaptive Flashcards · Risk Practice              Card 6 of 18      ║
║  Today's focus: Risk (34% → target 70%)      ████░░░░░░░  33%      ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  SCENARIO-TYPE CARD  (matched to your preferred format)             ║
║  ─────────────────────────────────────────────────────────────────  ║
║                                                                      ║
║  A key supplier informs the PM they cannot deliver hardware         ║
║  until 3 weeks after the agreed date. The stage tolerance           ║
║  allows ±1 week. What risk response type is most appropriate?       ║
║                                                                      ║
║  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────┐  ║
║  │   Reduce     │  │    Avoid     │  │   Transfer   │  │ Accept │  ║
║  └──────────────┘  └──────────────┘  └──────────────┘  └────────┘  ║
║                                                                      ║
║                                          [Reveal answer]            ║
╚══════════════════════════════════════════════════════════════════════╝

After reveal:

╔══════════════════════════════════════════════════════════════════════╗
║  ✓ Transfer — Correct                                                ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  Transfer shifts the financial risk to the supplier (contract       ║
║  penalty clause). Reduce would apply if you could partially         ║
║  mitigate. Avoid would mean cancelling the dependency entirely.     ║
║                                                                      ║
║  PRINCE2 reference: Risk practice · Respond step                    ║
║                                                                      ║
║  How well did you know this?                                         ║
║  😰 Not at all   😐 Guessed   🤔 Unsure   😊 Knew it   ✅ Certain  ║
║                                                                      ║
║  [← Flag for review]                         [Next card →]          ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

### Screen E — Session Summary & Spaced Repetition Schedule

```
╔══════════════════════════════════════════════════════════════════════╗
║  Session Complete · Risk Practice                                    ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  SCORE THIS SESSION                                                  ║
║  13/18 correct  (72%)   ▲ +38% from your baseline (34%)            ║
║                                                                      ║
║  CARD BREAKDOWN                                                      ║
║  ✅  Mastered (next review: May 19)   ━━━━━━░░░░  8 cards           ║
║  🔄  Review soon (next review: May 7) ━━░░░░░░░░  3 cards           ║
║  ⚠️  Needs work (next review: May 6)  ░░░░░░░░░░  7 cards           ║
║                                                                      ║
║  TOPIC PROGRESS (this session's impact)                             ║
║  Risk:  34% → 58%   ████████░░  ▲ +24 pts                          ║
║                                                                      ║
║  NEXT RECOMMENDED ACTION                                             ║
║  ● Come back May 6 (tomorrow) for your 7 flagged Risk cards         ║
║  ● After that: start Quality cards (44%) — your next critical gap   ║
║                                                                      ║
║  [Save progress]             [Start Quality cards now →]            ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

### Screen F — AI Study Planner (adaptive day-by-day schedule)

```
╔══════════════════════════════════════════════════════════════════════╗
║  AI Study Planner · PRINCE2® Practitioner                           ║
║  64 days to exam · 1 hr/day budget · Currently: Behind by 2 days   ║
╠══════════════════════════════════════════════════════════════════════╣
║                                                                      ║
║  WEEK 1 PLAN  (auto-adjusted based on your diagnostic)              ║
║                                                                      ║
║  Mon May 5   [TODAY]   Risk flashcards (34%)       45 min  ●─────  ║
║  Tue May 6   [TOMORROW] Risk review + Quality intro 60 min  ○─────  ║
║  Wed May 7             Quality flashcards (44%)    60 min  ○─────  ║
║  Thu May 8             Plans + Progress            60 min  ○─────  ║
║  Fri May 9             Scenario simulation paper 1 90 min  ○─────  ║
║  Sat May 10            Rest + light flashcard sweep 20 min ○─────  ║
║  Sun May 11            Gap report review            30 min  ○─────  ║
║                                                                      ║
║  ─────────────────────────────────────────────────────────────────  ║
║  ⚙  Adjusts automatically when you:                                 ║
║     — Complete a session early   — Miss a day   — Sit a mock exam  ║
║                                                                      ║
║  [Reschedule around a busy week]        [Export to Google Calendar] ║
╚══════════════════════════════════════════════════════════════════════╝
```

---

## 7. Adaptive Parameters Per AI Tool

The engine does not just adapt flashcards. Every `category: "ai"` tool receives a
personalised `SessionConfig`. Here is how each tool uses it:

```
┌──────────────────────────────────┬─────────────────────────────────────────────────────┐
│  AI Tool                         │  What the Adaptive Layer Changes                    │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│  Adaptive Flashcard System       │  Topic mix, card type (definition/scenario/         │
│                                  │  application), difficulty, spaced repetition        │
│                                  │  interval, feedback depth                           │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│  AI Study Planner                │  Daily schedule, topic sequence, session length,    │
│                                  │  buffer days before exam, catch-up plan if behind   │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│  Mock Exam + AI Gap Report       │  Which gaps to highlight in the report,             │
│                                  │  comparison to learner's known strengths,           │
│                                  │  prioritised remediation list                       │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│  Practice Cards (7 Practices)    │  Which card to surface first, which Apply Now       │
│                                  │  scenario is pre-populated, coaching tone           │
├──────────────────────────────────┼─────────────────────────────────────────────────────┤
│  AI Interview Coach              │  Question difficulty, domain focus (tailored to     │
│  (Gold tier)                     │  user's industry), feedback coaching depth          │
└──────────────────────────────────┴─────────────────────────────────────────────────────┘
```

---

## 8. Sample Case Scenarios — Four Learner Profiles

---

### Case 1 — Sarah: Career Switcher, Zero PM Background

```
PROFILE
  Role:           Marketing Manager (transitioning to PM)
  Experience:     0 years in project management
  Prior certs:    None
  Tier:           Silver
  Exam date:      90 days away
  Study time:     2 hours/day
  Diagnostic:     Overall score 31% — all topics below 50%
```

**How the LMS adapts:**

```
ADAPTIVE RESPONSE

Flashcards
  ─ Format: Definition-first cards (build vocabulary before scenarios)
  ─ Difficulty: Starts at Level 1 (terminology, recall)
  ─ Sequence: Principles → Business Case → Organisation (logical build-up)
  ─ Feedback: Detailed coaching mode — explains WHY after every wrong answer
  ─ Session length: 15 cards max (prevent overwhelm)
  ─ Spaced repetition: 1-day intervals until 60% retention per topic

AI Study Planner
  ─ Generates a 3-phase plan:
      Phase 1 (weeks 1–4): Foundation concepts + definitions
      Phase 2 (weeks 5–10): Scenario application + mock papers
      Phase 3 (weeks 11–13): Gap drilling + exam strategy
  ─ Builds in 2 rest days/week (pacing for a beginner)
  ─ Flags PRINCE2 manual access as daily reference tool

Gap Report (after mock exam 1)
  ─ Highlights all 7 topics with improvement trajectory
  ─ Celebration of early wins (any topic crossing 50%)
  ─ Coaching framing: "Here is what to focus on this week"

LMS DASHBOARD VIEW FOR SARAH
╔════════════════════════════════════════════════════════════╗
║  Welcome back, Sarah  ·  Day 14 of 90                      ║
║  ░░░░░░░░░░░░░░░░░░░░░░░░  16% through your plan           ║
╠════════════════════════════════════════════════════════════╣
║  Today's session (2 hrs)                                   ║
║  ─ Business Case flashcards  (was 31% → now 48%)  40 min  ║
║  ─ Organisation flashcards   (new topic)          40 min  ║
║  ─ Read: Processes overview  (PRINCE2 manual)     40 min  ║
║                                                            ║
║  Your progress                                             ║
║  Principles    ██████████  61%  ✓ First mastered topic!   ║
║  Business Case ███████░░░  48%  ▲ Keep going              ║
║  Organisation  █████░░░░░  31%  ↑ New — start today       ║
║  [Continue today's plan →]                                 ║
╚════════════════════════════════════════════════════════════╝
```

---

### Case 2 — Raj: Experienced PM, PRINCE2 Foundation Holder

```
PROFILE
  Role:           Senior IT Project Manager (8 years)
  Experience:     8 years PM, 3 years PRINCE2 in practice
  Prior certs:    PRINCE2 Foundation, ITIL 4
  Tier:           Gold
  Exam date:      45 days away
  Study time:     1 hour/day
  Diagnostic:     Overall score 71% — strong on processes, gaps in tailoring
                  and people dimension
```

**How the LMS adapts:**

```
ADAPTIVE RESPONSE

Flashcards
  ─ Format: Scenario-heavy (skips definition cards — already knows these)
  ─ Difficulty: Starts at Level 3 (complex multi-principle scenarios)
  ─ Sequence: Tailoring → People Dimension → Risk (his weak spots)
  ─ Feedback: Brief mode — confirms right answers quickly, no hand-holding
  ─ Session length: 30 cards (can handle high volume)
  ─ Spaced repetition: 3-day intervals for mastered topics (skip the basics)

  SKIPPED ENTIRELY for Raj:
  ─ All Level 1 definition cards (terminology he already knows)
  ─ Principles cards (scored 89% — flagged as mastered)

AI Study Planner
  ─ Condensed 45-day plan (experienced learner, shorter ramp needed)
  ─ Week 1: Jump straight to scenario papers (no foundation phase)
  ─ Identifies open-book exam strategy as key differentiator for Raj
  ─ Schedules mock papers from Week 2 (not Week 6 as it would for Sarah)

Gap Report (after mock exam 1)
  ─ Focuses only on tailoring scenarios — shows gap vs passing threshold
  ─ Cross-references his industry context (IT) with scenario types
  ─ Shows percentage points needed: "Close 9 more points in Tailoring to pass"

LMS DASHBOARD VIEW FOR RAJ
╔════════════════════════════════════════════════════════════╗
║  Welcome back, Raj  ·  Day 8 of 45   ·  On track ✓        ║
║  █████░░░░░░░░░░░░░░░░░  18% through your plan             ║
╠════════════════════════════════════════════════════════════╣
║  Today's session (1 hr)                                    ║
║  ─ Tailoring scenarios     (68% → target 80%)    35 min   ║
║  ─ People dimension cards  (58% → target 75%)    25 min   ║
║                                                            ║
║  SKIPPED (mastered)                                        ║
║  ✓ Principles (89%)   ✓ Change (91%)   ✓ Business Case    ║
║                                                            ║
║  Mock exam recommended: May 12  (you're ready)             ║
║  [Continue today's plan →]                                 ║
╚════════════════════════════════════════════════════════════╝
```

---

### Case 3 — Emma: PMP Certified, First-time PRINCE2 Learner

```
PROFILE
  Role:           Programme Manager, Financial Services
  Experience:     12 years PM, PMP + CAPM + MSP
  Prior certs:    PMP, CAPM, MSP Foundation
  Tier:           Bronze
  Exam date:      30 days away (tight timeline)
  Study time:     30 minutes/day
  Diagnostic:     Overall score 54% — strong on governance concepts,
                  weak on PRINCE2-specific terminology and processes (SU, IP, DP, CS, MP, SB, CP)
```

**How the LMS adapts:**

```
ADAPTIVE RESPONSE

Flashcards
  ─ Format: Comparative cards ("PMP equivalent" framing where possible)
    e.g. "In PMP, this is the Project Charter. In PRINCE2, it is the ___"
  ─ Difficulty: Mixed — easy on concepts (she already knows PM), hard on PRINCE2 specifics
  ─ Sequence: Processes first (her biggest gap), then terminology bridging
  ─ Feedback: Bridge-mode — "You know this as [PMP term], in PRINCE2 it is [term]"
  ─ Session length: 15 cards max (30-min constraint is hard)

  SKIPPED for Emma:
  ─ PM fundamentals cards (she knows these cold)
  ─ Generic governance concept cards

AI Study Planner
  ─ 30-day sprint plan (urgent timeline)
  ─ CRITICAL: Prioritises open-book exam strategy (her time is too short for deep retention)
  ─ Schedules mock exam in Week 2 (identify real gaps fast, not later)
  ─ Flags "PRINCE2 process acronyms" as high-priority cheat-sheet to memorise
  ─ Pacing: 15 min flashcards + 15 min scenario reading per day (split session)

LMS ALERT — Surfaced to Emma on Day 1:
  "Your exam is 30 days away on a 30-min/day budget.
   We've prioritised the 3 highest-weight exam topics for you.
   Everything else is queued for after your first mock result."

Gap Report
  ─ Immediate urgency framing: score needed = 60% (42/70 questions)
  ─ Shows current predicted score based on diagnostic: 54%
  ─ Shows minimum effort to close gap: "+6 points across Processes and Tailoring"

LMS DASHBOARD VIEW FOR EMMA
╔════════════════════════════════════════════════════════════╗
║  Welcome back, Emma  ·  30 days to exam  ·  ⚠ Tight plan  ║
║  Plan adapted for 30-min/day sprint mode                   ║
╠════════════════════════════════════════════════════════════╣
║  TODAY (30 min — not a minute more)                        ║
║  ─ PRINCE2 Processes (SU/IP/DP)  flashcards    15 min     ║
║  ─ Tailoring scenario reading                  15 min     ║
║                                                            ║
║  Predicted score: 54%  →  Pass threshold: 60%             ║
║  Gap to close: +6 pts  ·  Achievable in 30 days ✓         ║
║                                                            ║
║  Sprint milestones                                         ║
║  May 12  Mock exam 1  (identify real gaps)                 ║
║  May 20  Mock exam 2  (target 62%)                         ║
║  May 28  Final review (hot cards only)                     ║
║  [Start today's sprint →]                                  ║
╚════════════════════════════════════════════════════════════╝
```

---

### Case 4 — David: Returning Learner, Failed Practitioner Exam Once

```
PROFILE
  Role:           Project Coordinator, Construction
  Experience:     4 years PM
  Prior certs:    PRINCE2 Foundation
  Prior attempts: 1 (failed at 57% — missed pass by 2%)
  Tier:           Gold
  Exam date:      28 days away (re-sit booked)
  Study time:     2 hours/day
  Diagnostic:     Overall score 63% — previously weak on tailoring,
                  now moderate; still weak on scenario application
                  and management products
```

**How the LMS adapts:**

```
ADAPTIVE RESPONSE

Critical signal: priorAttempts = 1
Engine applies "re-sit mode" which changes the entire approach:

Flashcards
  ─ Format: Application cards ONLY (he knows theory — failed on application)
  ─ Difficulty: Hard-only — no easy review cards (he needs exam-level pressure)
  ─ Sequence: Management products → Tailoring → Scenario multi-practice
  ─ Feedback: Exam-realism mode — no coaching after wrong answer (trains exam discipline)
             After session: full debrief of all wrong answers
  ─ Timed mode: 2-min timer per card (mirrors exam pace of ~2.1 min per question)
  ─ Session length: 35 cards (he needs high volume, exam is close)

AI Study Planner — Re-sit Edition
  ─ Week 1: Diagnose what specifically caused the fail (maps against exam topic weights)
  ─ Week 2: Intensive application scenarios on failing topics
  ─ Week 3: 3 full mock papers + gap drill after each
  ─ Week 4: Open-book navigation speed training (exam strategy)
  ─ Surfaces: "Open-book exam strategy guide" as Priority 1 tool (Gold tier)

Gap Report
  ─ Compares current diagnostic to fail-attempt data
  ─ Shows: "You failed by 3 questions. Here are the 4 topic areas most likely responsible."
  ─ Targeted remediation: "Fix these 2 topics → 90% chance of passing re-sit"

LMS ALERT — Surfaced to David on enrolment:
  "We see this is your re-sit. Your previous score of 57% was 3 questions from passing.
   We've adjusted your plan to focus on exam application, not review of content you know.
   Your new plan is 4 weeks of targeted scenario drilling."

LMS DASHBOARD VIEW FOR DAVID
╔════════════════════════════════════════════════════════════╗
║  Welcome back, David  ·  Re-sit plan active  ·  28 days   ║
║  Mode: Exam application focus (theory skipped)             ║
╠════════════════════════════════════════════════════════════╣
║  TODAY (2 hrs — re-sit mode)                               ║
║  ─ Tailoring scenarios  ⏱ Timed (2 min/card)    50 min   ║
║  ─ Mgmt products cards  ⏱ Timed                 40 min   ║
║  ─ Scenario debrief     (review wrong answers)  30 min   ║
║                                                            ║
║  RE-SIT TRACKER                                            ║
║  Previous score:   57%  (failed — 3 Qs short)             ║
║  Current estimate: 64%  (predicted to pass ✓)              ║
║  Target score:     68%  (safe buffer above 60%)            ║
║                                                            ║
║  Mock exam scheduled: May 15  (8 days away)                ║
║  [Start timed session →]                                   ║
╚════════════════════════════════════════════════════════════╝
```

---

## 9. Data Flow Architecture (Technical)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  DATA LAYER                                                                  │
│                                                                              │
│  user_profiles        ←── Onboarding form                                   │
│  diagnostic_results   ←── 15-question adaptive diagnostic                   │
│  card_interactions    ←── Every flashcard answer (correct/incorrect/time)   │
│  session_summaries    ←── Per-session aggregates                            │
│  mock_exam_results    ←── Scores by topic from simulation papers            │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  ADAPTIVE ENGINE (runs server-side, per session)                             │
│                                                                              │
│  1. Aggregate user data into LearnerSnapshot                                 │
│  2. Run GapMatrix calculation                                                │
│  3. Apply spaced repetition schedule                                         │
│  4. Generate SessionConfig                                                   │
│  5. Return config to LMS tool via API                                        │
│                                                                              │
│  Response time target: < 300ms (imperceptible to user)                      │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  LMS TOOLS (consume SessionConfig)                                           │
│                                                                              │
│  Adaptive Flashcard System   →  Renders personalised card queue              │
│  AI Study Planner            →  Renders personalised day-by-day schedule     │
│  Mock Exam + Gap Report      →  Renders prioritised gap analysis             │
│  Practice Cards              →  Pre-populates scenario fields                │
│  AI Interview Coach          →  Sets question domain + difficulty            │
└──────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  FEEDBACK LOOP                                                               │
│                                                                              │
│  Every tool interaction → writes back to card_interactions / session data   │
│  Engine re-runs on next session → adapts to latest state                    │
│  Improvement is continuous: the more the learner uses it, the better it fits│
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Build Phases — What to Ship and When

### Phase 1 — MVP (ship with the LMS)
- [ ] Onboarding profile form (5 questions, stored in localStorage or DB)
- [ ] Static topic-score initialisation (manual input or simple quiz)
- [ ] Flashcard queue ordered by topic score (lowest first)
- [ ] Session summary with card breakdown
- [ ] Study planner with static daily blocks (personalised by exam date)

**What this buys:** The LMS already feels personalised, even without AI.
All four learner scenarios above work at a basic level in Phase 1.

### Phase 2 — Adaptive Core
- [ ] 15-question diagnostic on enrolment
- [ ] Spaced repetition scheduling per card
- [ ] Difficulty levels per card (tag each card L1/L2/L3)
- [ ] Session config generation based on learner snapshot
- [ ] Gap report generation after mock exams

**What this buys:** The flashcard system genuinely behaves differently per learner.
Raj skips basics; Sarah gets coaching mode; David gets timed pressure.

### Phase 3 — Full AI Layer
- [ ] LLM-generated explanations calibrated to learner level
- [ ] Comparative framing for career switchers (PMP → PRINCE2 bridges)
- [ ] Re-sit mode: automatic detection + plan switch on `priorAttempts > 0`
- [ ] Predictive pass probability score (updated daily)
- [ ] Push notifications at spaced repetition due times
- [ ] Cross-device session continuity

**What this buys:** The four scenarios above run fully automatically.
The LMS feels like a personal tutor, not a content library.

---

## 11. Key Design Principles

1. **Transparent adaptation** — Always show the learner WHY the tool is configured
   as it is. ("We're starting with Risk because it's your lowest topic at 34%.")
   Never adapt silently.

2. **Learner override** — Every adaptive decision can be overridden.
   ("I want to review Principles today instead.") The engine notes this and
   re-weights the schedule, but respects autonomy.

3. **Progress as motivation** — Every session shows before/after topic scores.
   The learner sees the flashcard working in real time. This drives return sessions.

4. **Graceful degradation** — If the user skips the diagnostic, the engine
   starts with balanced topic distribution and infers gaps from interaction data
   within the first 2 sessions.

5. **Exam-gate all logic** — Every adaptive decision is ultimately grounded in
   "does this maximise the probability of passing the exam on the target date?"
   Engagement is a means, not the goal.

---

## 12. Tech Stack

### What the Project Already Has

| Layer | Current |
|---|---|
| Frontend framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + custom PRINCE2 design tokens |
| Language | TypeScript |
| Hosting | **Railway** |
| LLM gateway | **OpenRouter** (DeepSeek default; Claude / GPT-4o / Gemini switchable) |

The adaptive engine and all three build phases are additive — nothing in the
existing stack needs replacing.

---

### Phase 1 Stack — MVP (Feels personalised, no real AI yet)

| Need | Tool | Reason |
|---|---|---|
| Database | **Supabase** (Postgres) | Free tier, built-in auth, real-time, native Next.js support |
| Auth | **Supabase Auth** | Learner login/session — same SDK as the DB |
| ORM | **Prisma** | Type-safe DB queries, auto-generates TS types from schema |
| Client state | **Zustand** | Lightweight — holds LearnerSnapshot between sessions |
| Forms + validation | **React Hook Form + Zod** | Onboarding profile form and all input validation |

No new infrastructure required at this phase. Supabase handles DB, auth, and
file storage in one service. Railway serves the Next.js app via Nixpacks
auto-build — push to GitHub, it deploys.

---

### Phase 2 Stack — Adaptive Core (Spaced repetition, gap engine, session config)

| Need | Tool | Reason |
|---|---|---|
| Adaptive engine | **Next.js Route Handlers** | Runs as `/api/session-config` — already in the stack, no new service |
| Background jobs | **Trigger.dev** | Nightly plan recalculation, spaced repetition scheduling |
| Session cache | **Upstash Redis** | Caches `SessionConfig` per learner — engine runs once, serves fast |
| Email nudges | **Resend** | "Your Risk cards are due for review" — simple REST API, Next.js native |
| Analytics | **PostHog** | Tracks every card interaction, session length, drop-off by topic |

The adaptive engine itself is plain TypeScript — no ML library or external
AI service needed at this phase. Pure functions reading from the DB and
returning `SessionConfig`.

```
API routes added in Phase 2:

  POST /api/session-config      → Runs adaptive pipeline, returns SessionConfig
  POST /api/card-interaction    → Logs answer, updates spaced repetition schedule
  GET  /api/study-plan          → Returns personalised day-by-day schedule
  GET  /api/gap-matrix          → Returns topic gap analysis for dashboard
```

---

### Phase 3 Stack — Full AI Layer (LLM explanations, predictive scoring, bridging)

| Need | Tool | Reason |
|---|---|---|
| LLM gateway | **OpenRouter API** | Single API key — routes to any model; default DeepSeek, upgrade to Claude / GPT-4o / Gemini per call |
| AI SDK | **Vercel AI SDK** (`ai` package) | Works on any Node.js server incl. Railway — `streamText`, `useChat`, zero boilerplate |
| OpenRouter provider | `createOpenAI({ baseURL: "https://openrouter.ai/api/v1" })` | OpenRouter exposes an OpenAI-compatible endpoint; drop-in with Vercel AI SDK |
| Vector search | **pgvector** (via Supabase) | Semantic search across flashcard content — no separate DB needed |
| Push notifications | **OneSignal** | Spaced repetition due-time nudges across browser and mobile |
| File storage | **Supabase Storage** | Work Application mode — learners upload real project docs |

#### LLM Model Options via OpenRouter

All four models are available through the same API key. Switch the `model`
string per route — no code changes beyond that.

| Model | OpenRouter ID | Use case | Cost (approx) |
|---|---|---|---|
| **DeepSeek V3** *(default — test here first)* | `deepseek/deepseek-chat` | Flashcard explanations, study plan text, gap reports | ~$0.27 / 1M tokens |
| **Claude Sonnet 4.6** | `anthropic/claude-sonnet-4-6` | Complex coaching, PMP→PRINCE2 bridging, re-sit analysis | ~$3 / 1M tokens |
| **GPT-4o** | `openai/gpt-4o` | Scenario generation, interview coach questions | ~$2.50 / 1M tokens |
| **Gemini 1.5 Pro** | `google/gemini-pro-1.5` | Long-context study plan generation, document analysis | ~$1.25 / 1M tokens |

**Switching strategy:** Start all endpoints on DeepSeek during development and
testing. Promote individual routes to Claude / GPT-4o / Gemini only when
output quality needs justify the cost increase. The `model` value lives in an
environment variable per route — no redeploy needed to switch.

```ts
// lib/llm.ts — single place to configure model per route
import { createOpenAI } from "@ai-sdk/openai";

export const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const LLM_MODELS = {
  explain:      process.env.LLM_EXPLAIN_MODEL  ?? "deepseek/deepseek-chat",
  bridge:       process.env.LLM_BRIDGE_MODEL   ?? "deepseek/deepseek-chat",
  coach:        process.env.LLM_COACH_MODEL    ?? "deepseek/deepseek-chat",
  studyPlan:    process.env.LLM_PLAN_MODEL     ?? "deepseek/deepseek-chat",
} as const;
```

```ts
// app/api/explain/route.ts — streams explanation into flashcard UI
import { streamText } from "ai";
import { openrouter, LLM_MODELS } from "@/lib/llm";

export async function POST(req: Request) {
  const { cardContext, learnerLevel } = await req.json();
  const result = await streamText({
    model: openrouter(LLM_MODELS.explain),
    system: PRINCE2_SYSTEM_PROMPT,   // static — cached by OpenRouter for Claude
    prompt: buildExplainPrompt(cardContext, learnerLevel),
  });
  return result.toDataStreamResponse();
}
```

```
API routes added in Phase 3:

  POST /api/explain             → Streams explanation to flashcard (DeepSeek default)
  POST /api/bridge              → PMP→PRINCE2 concept bridges — Emma's case
  GET  /api/pass-probability    → Predicted pass % from LearnerSnapshot (no LLM needed)
  POST /api/coach               → AI Interview Coach — streaming scenario Q&A
```

---

### Full Stack Architecture Diagram

```
Browser  (Next.js App Router + Tailwind)
  │
  ├── Zustand              client state — LearnerSnapshot, card queue, session config
  ├── React Hook Form      onboarding profile, diagnostic form, apply-tool inputs
  └── Vercel AI SDK        streaming LLM responses into flashcard feedback UI
          │
          ▼
Next.js Route Handlers  (/api/*)          ← deployed on Railway
  ├── /api/session-config      Adaptive Engine (TypeScript) — reads DB, returns config
  ├── /api/card-interaction    Logs answer, recalculates spaced repetition interval
  ├── /api/study-plan          Personalised day-by-day schedule generation
  ├── /api/explain             OpenRouter → streams explanation to card
  ├── /api/pass-probability    Predictive score from LearnerSnapshot
  └── /api/coach               AI Interview Coach — domain + difficulty from profile
          │
          ├──────────────────────────────────────┐
          ▼                                      ▼
Upstash Redis                           Trigger.dev
  Caches SessionConfig per learner        Nightly plan recalc
  TTL: 1 session (~24 hrs)               Spaced repetition scheduler
                                          Streak reminders
          │
          ▼
Supabase  (Postgres + Auth + Storage + pgvector)
  ├── user_profiles              Onboarding background data
  ├── diagnostic_results         15-question knowledge map scores
  ├── card_interactions          Every answer: correct, time, confidence
  ├── session_summaries          Per-session aggregates
  ├── mock_exam_results          Topic scores from simulation papers
  └── card_embeddings            pgvector — semantic flashcard search
          │
          ▼
External APIs
  ├── OpenRouter API             LLM gateway — DeepSeek / Claude / GPT-4o / Gemini
  │     └── deepseek-chat        default model (test + cost baseline)
  │     └── claude-sonnet-4-6   upgrade for coaching + bridging routes
  │     └── gpt-4o              upgrade for scenario generation
  │     └── gemini-pro-1.5      upgrade for long-context study plans
  ├── Resend                     Email nudges ("Risk cards due tomorrow")
  ├── PostHog                    Analytics — card performance, drop-off tracking
  └── OneSignal                  Push notifications for spaced repetition reminders
```

---

### Infrastructure & Deployment

| Layer | Service |
|---|---|
| Hosting | **Railway** — deploys Next.js via Nixpacks; GitHub push → auto-deploy |
| Database | **Supabase** — managed Postgres, EU region for GDPR compliance |
| Cache | **Upstash Redis** — serverless, pay per request, no idle cost |
| CDN / proxy | **Cloudflare** (free tier) — DNS, TLS, edge caching in front of Railway |
| Secrets | Railway Environment Variables (set per service, injected at build) |
| CI/CD | Railway GitHub integration — redeploys on push to `main` |

**Railway deployment setup:**
```
railway.toml

[build]
  builder = "nixpacks"

[deploy]
  startCommand = "npm run start"
  healthcheckPath = "/api/health"
  restartPolicyType = "on_failure"
```

Environment variables to configure in Railway dashboard:
```
OPENROUTER_API_KEY=...
LLM_EXPLAIN_MODEL=deepseek/deepseek-chat      # swap to test other models
LLM_BRIDGE_MODEL=deepseek/deepseek-chat
LLM_COACH_MODEL=deepseek/deepseek-chat
LLM_PLAN_MODEL=deepseek/deepseek-chat
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

---

### Cost at Scale

| Service | Free tier | Paid starts at |
|---|---|---|
| Railway | $5 free credits/mo (Hobby: $5/mo) | ~$5–20/mo depending on usage |
| Supabase | 500 MB DB, 50k auth users | ~$25/mo |
| Upstash Redis | 10k requests/day | ~$10/mo |
| OpenRouter — DeepSeek V3 | — | ~$0.27 / 1M tokens |
| OpenRouter — Claude Sonnet 4.6 | — | ~$3 / 1M tokens |
| OpenRouter — GPT-4o | — | ~$2.50 / 1M tokens |
| OpenRouter — Gemini 1.5 Pro | — | ~$1.25 / 1M tokens |
| Resend | 3k emails/mo | ~$20/mo |
| PostHog | 1M events/mo | Free up to that |
| Trigger.dev | 50k runs/mo | ~$20/mo |
| OneSignal | 10k push/mo | Free up to that |
| Cloudflare | Full free tier covers this scale | Free |

**For an MVP with ~500 active learners: ~$35–80/month.**

LLM cost depends on model choice per route. Running all routes on DeepSeek
during development costs near zero. A mixed-model production setup
(DeepSeek for explanations, Claude for coaching) estimates approximately
$0.10–0.40 per active learner per month depending on session volume.
Switching the env vars on Railway lets you test each model against real
learner data before committing to the cost.

---

### Decision: Why OpenRouter Instead of Direct Model APIs?

Three reasons:

1. **One key, all models.** OpenRouter gives access to DeepSeek, Claude,
   GPT-4o, and Gemini under a single API key with a single endpoint format.
   No Anthropic SDK, no OpenAI SDK, no Google SDK to maintain separately.

2. **Model-per-route flexibility.** Different LMS features have different
   quality-cost trade-offs. A flashcard explanation can tolerate DeepSeek.
   A re-sit coaching session for David warrants Claude. Switching is one
   env var change — no code change, no redeploy.

3. **Testing baseline.** DeepSeek V3 is the cheapest capable model on
   OpenRouter. All routes start there. You get real production signal on
   output quality before deciding which routes justify the upgrade to Claude
   or GPT-4o.

### Decision: Why Railway Instead of Vercel?

Railway runs Next.js as a persistent Node.js process — no function timeout
limits, no cold starts on the adaptive engine API routes, and direct
WebSocket support if needed later for real-time session sync. It also
connects to Supabase and Upstash the same way Vercel does. Deployment
is equally automatic via GitHub push.
