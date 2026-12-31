# Zishu first-entry flow and MíngQuán plan

## Findings

- User-provided screenshots now verify the clean-profile sequence: brief loading → Welcome language/script selection → anonymous-count choice → Tutorial for 一 (`yī`).
- The Welcome screen has independent radio groups for app language (English/中文) and learned script (Simplified/Traditional), with Continue pinned near the bottom.
- The anonymous-count screen explains aggregate usage counts, links to details/privacy, and offers Send counts / Don't send. This is visible in the supplied reference screenshot.
- The Tutorial screenshot shows three stage dots, a large writing board on the left, Pinyin and meaning on the right, and Erase / Next Step / Show All controls.
- The supplied post-onboarding Home screenshot shows a preconfigured 100-character goal ending January 30, a 4-per-day pace, **Start learning: HSK 1**, **I already know some characters**, Endless Practice, and Search Characters. One learned character is reflected in the Home state.
- The supplied Progress screenshot shows the same goal (December 31–January 30, 31 days), 1 learned, 0 minutes, streak 0, today's Learn 1/4, Review **All caught up**, and an empty Most Missed state.
- The browser session used for direct inspection already had saved progress, so its root view showed the returning-user **Character Sets** screen. That view is not the first-run flow.
- At 390 × 844, the returning-user Sets screen used a two-column card grid, a floating search button, and fixed bottom navigation. Home showed a review action, active daily goal, Endless Practice, Search Characters, and Recent Sets.
- No saved source data was reset. The clean-profile sequence is recorded from the user's direct observation; the live browser did not reproduce it because it was already initialized.

## Telemetry constraint

The current reference includes anonymous-count consent, but MíngQuán's `AGENTS.md` prohibits telemetry. Do not implement Send counts or collect analytics. Recommended adaptation: keep a short privacy explanation in the onboarding flow that clearly says MíngQuán does not collect usage counts, with a single Continue action; do not imply a choice controls a service that is not present.

## Current MíngQuán state

- `src/features/onboarding/pages/OnboardingPage.tsx` already provides language/script selection, a privacy note, tutorial start, and a skip-to-Home action.
- `src/app/router.tsx` exposes `/onboarding`, but `/` always redirects to `/sets`; first-time users are not routed into onboarding.
- `AppPreferences` has a persisted `onboardingCompleted` value, but the current onboarding page updates `hasSeenOnboarding` in the writing demo store instead. That flag is transient and is not the persisted startup gate.
- `AppProviders` already waits for preference hydration before rendering the router, so a route guard can use the hydrated preference without adding another loading layer.
- The current onboarding Continue action starts a real tutorial session for 一. Completing or skipping setup needs to update the persisted preference consistently.
- Home and Progress already render goals and day-ledger data, but a new profile currently has no default goal to render. The default goal and its first-run day record need deliberate initialization.

## Recommended implementation plan

### 1. Persist the first-run decision

- Reuse the existing preference hydration gate, then resolve `/` from the persisted onboarding flag so Sets does not flash before redirecting.
- Route a new profile to `/onboarding`; route a completed profile to the existing Sets screen.
- Preserve direct links to study, help, and settings for completed profiles. Do not force existing users through setup after upgrades.

### 2. Match the current sequence and MíngQuán rules

- Show a short Rice Paper loading state only while preferences/first-run state resolve.
- Keep language and script choices on one Welcome screen. Default to Vietnamese and Simplified Chinese per repo requirements; retain English/Chinese and Traditional as choices.
- Adapt the anonymous-count step into a privacy-only explanation with no data collection or false Send/Don't send choice.
- Make the primary action start the existing real tutorial for 一. Retain an accessible skip path to Home, and persist completion if skipped.
- Match the tutorial's three-step indicator and board/details/tool layout using the existing writing session; test on mobile and tablet where the reference rearranges the wide side-by-side layout.
- Initialize the starter goal once for a new profile: 100 new characters over 31 calendar days, anchored to the local study day, with daily quota computed as `ceil(100 / 31) = 4`. Do not replace or duplicate a goal on later launches.
- After tutorial completion, land on Home with **Start learning: HSK 1**, **I already know some characters**, Endless Practice, and Search. The post-tutorial character 一 should count as learned once.
- Ensure Progress shows the same goal and a consistent day ledger: 1 learned, today's 1/4, zero reviewed/duration if none occurred, zero streak until the daily quota is reached, and no Most Missed items initially. If onboarding is skipped, counters must reflect that no tutorial character was completed.
- Keep Sets reachable from bottom navigation and make the configured starter sets available. Do not add an account/profile requirement.

### 3. Handle interruption and returning users

- Persist onboarding completion before navigation so reloads do not restart setup.
- If the tutorial is interrupted, resume its draft when available; otherwise restart safely without duplicate learned progress.
- Keep language/script selections in preferences and editable later in Settings.

### 4. Acceptance checks

- Fresh database: `/` → brief loading → Welcome → privacy explanation → tutorial → Sets.
- Fresh database skip: `/` → Welcome → Home, and reload does not reopen Welcome.
- Existing database: `/` opens Sets without an onboarding flash.
- Reload during tutorial restores the tutorial position or safely restarts without duplicate records.
- After the tutorial, Home and Progress show the same persisted goal, learned count, and daily ledger; repeating or reloading onboarding does not create duplicate goals or learned events.
- Fresh-profile skip creates the default goal once but does not claim 一 was learned.
- Check 390 × 844 and tablet dimensions for overflow, navigation clearance, and touch targets.
- Verify no analytics request or account prompt is introduced.

## Evidence limits

The live browser verified the returning-user landing and responsive Sets/Home surfaces. A clean-profile reset was not performed. The current first-run screens are verified from the user's supplied screenshots and report. The reference's Send counts behavior is not part of the MíngQuán implementation plan because the repo prohibits telemetry.
