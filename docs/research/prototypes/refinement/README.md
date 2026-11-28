# U5 refinement: identity, motion and dark mode for onboarding B and guidance A

Throwaway HTML, like the rest of `docs/research/prototypes/`. Nothing here is imported into `src/`. Nothing calls `/api/guidance`, Gemini or any other service, and nothing is stored in the browser.

Status: Andres chose onboarding B and guidance A on 2026-11-28 and asked for a stronger logo, a livelier feel and dark mode. This folder compares three identity directions inside those two screens. After reviewing it, Andres chose **Identity 3, Talk it over**, the tightened paste screen and compact A, including its closing line (2026-11-28). The recommendation below is kept as the record of what was proposed.

## Open it

The `u5-prototypes` service already serves this folder:

```sh
python3 -m http.server 4315 --bind 127.0.0.1 --directory docs/research/prototypes
```

- http://127.0.0.1:4315/refinement/ shows the three identities side by side in step 1 and in the answer, light and dark, plus both logo sheets.
- http://127.0.0.1:4315/refinement/app.html is the working flow. The dark prototype bar switches identity, screen, paste layout, guidance layout, saved answer, helper and motion.
- http://127.0.0.1:4315/ is the original U5 page. Its files are unchanged apart from a link to this folder and a status line in its README.

Hash parameters reproduce any screenshot: `logo=1|2|3`, `screen=1|2|g|logos`, `paste=orig|tight`, `ga=orig|compact`, `s=high-call|high-text|medium|low|fallback`, `helper=1|0`, `theme=light|dark`, `motion=reduce` and `chrome=0`. Example: `app.html#logo=2&screen=g&s=fallback&helper=0&theme=dark&chrome=0`.

## Files

| File | What it is |
|---|---|
| `index.html` | Overview: each identity in step 1 and in the answer, light and dark, in 12 frames of `app.html`, plus the logo sheet in light and dark |
| `app.html` | The prototype. Self-contained HTML, CSS and JavaScript, inline SVG logos, no external fonts or assets |
| `measure.js` | In-page measurement helpers (text size, contrast, targets, overflow, action position, focus ring). Inject it with any browser driver |
| `checks.json` | Every result below: 49 interaction checks, 168 layout measures, 90 reflow measures, 83 focus stops, motion timings, logo contrast and a note for each screenshot |
| `screenshots/` | 67 PNGs, listed at the end |
| `motion/` | Screen recordings of the same flow with normal and reduced motion, plus frame sheets |

## Saved answers

`app.html` copies the `STATES` table from `../guidance/index.html` unchanged. High (described call) comes from `fixtures/runs/u3-production-lookup.json`. High (pasted text), low and the AI-unavailable answer come from `fixtures/runs/u3-wording-production.json`. The medium answer is the hand-written sample from the original prototypes. The prototype bar names the source of each answer and shows the message it was made for.

When a reviewer types a message and presses **Get guidance**, the prototype shows the saved answer picked in the bar. A dashed note above it says "Prototype: this is the saved answer … made for a different message. It doesn't analyze what you typed. Nothing was sent." The note shows even with `chrome=0`.

## Identity directions

Each direction sets the logo, the brand color used by buttons, links and contact numbers, and the heading face. Body text stays in the system sans at 20 px for every direction. All three avoid shields, eyes, magnifiers and checkmarks. A checkmark next to an answer can read as "checked and safe", and `docs/kb/vision.md` says the app must never call a likely scam safe. Brand colors stay away from the orange, yellow and green used for risk.

| | 1. Two notes | 2. Underlined | 3. Talk it over |
|---|---|---|---|
| Logo | A paper note with a second note behind it, and a sans wordmark | "Second Look" in a book serif, ruled twice underneath. No symbol | Two speech bubbles in a rounded tile, and a humanist sans wordmark |
| Idea | A message picked up and looked at again | The way a careful reader marks a line they went back to | You and the person you check with |
| Color, light and dark | Harbor blue `#1f4e6b` and `#8fc3e3` | Aubergine `#4b3a6e` and `#c8b9e9` | Deep teal `#155e63` and `#86d0cc` |
| Heading face | Avenir Next | Iowan Old Style, then Charter, Palatino or Georgia | Seravek, then Gill Sans, Calibri or Trebuchet |
| For it | The symbol works alone at icon size. Keeps the blue the chosen prototypes used | The calmest of the three. Nothing in it can be mistaken for a button or a badge. The serif headings make the answer read like a note from a person | Puts the trusted person, the field with the strongest evidence (R01-F7), into the mark. The tile works as an app icon |
| Against it | Reads like a generic document icon. The fold and the back note are faint in light mode (2.06:1) and disappear below about 24 px | No symbol for a browser tab or home-screen icon, so the build needs a small mark later. The serif depends on the system | Speech bubbles are the usual chat-app icon, so it can suggest a texting service. The tile is the heaviest thing in the header. Teal is the brand color closest to the green used for low risk |

### Recommendation (before Andres's choice)

**2. Underlined.** The app's job is to slow someone down, and this is the only direction with no symbol to decode. The serif heading face is where the identity shows, and body text stays in the system sans at 18 px or more. The serif headings also bring back some of the calm-note feel from guidance B without changing A's labeled sections. Aubergine sits further from the risk colors than teal does.

The cost is a missing symbol. A browser tab and a home-screen icon need one, so the build would add a small "S" with the same double rule. That mark has not been drawn or tested here. If Andres wants a symbol now, 1. Two notes is the safer second choice. Its colors already match every screen he has seen.

These are judgments from the screenshots. Contrast, size and reflow pass for all three directions (see Measured results), so the measurements don't separate them.

**Andres's choice: Identity 3, Talk it over.** It wasn't the recommendation. Its costs, listed in the table above, become build checks: the teal brand must stay distinct from the low-risk green, and the tile is the heaviest thing in the header. The low answer always says "Low risk." in words, so color is never the only signal.

## What changed inside B and A

The layouts stay as chosen: B asks for the trusted person's name on its own screen with an equal **Skip this**, then shows the paste-or-describe screen with no channel question. A keeps labeled sections, the high, medium and low wording, and no risk level on the AI-unavailable answer. The prototype bar shows each change next to the original so Andres can compare them.

- **Shared header.** The logo and "Step 1 of 2" share one row. B's step 1 **Next** button moves from 2 px below the first view on a 375x667 phone to 42 px above it.
- **Tightened paste screen (chosen).** The "What happened?" heading labels the box, which removes a separate label line. The hint is shorter and keeps the call instruction. The box starts at four lines and grows as text arrives (CSS `field-sizing: content`, Chromium only). Body and hint text stay at 20 and 18 px. Nothing is sticky.
- **No privacy notice on the paste screen (Andres, 2026-11-28).** The first refinement kept the full notice, and **Get guidance** ended at 665 px on a 390x844 phone with Maria named. Andres then removed the notice from the screen for this interview project. The README's "Privacy and limits" section is the disclosure. The **As chosen** paste layout in the prototype bar still shows the old notice as history.
- **Compact A (proposal).** The low, medium and high scale is removed. The verdict heading keeps "High risk.", "Medium risk." or "Low risk." in words. Rendered and measured for the first time here: the low answer's next step ends at 653 px on a 375x667 phone, above the fold. With the scale it ends at 701 px, below the fold.
- **Closing line (proposal, editorial).** Compact A adds "You did the right thing by checking." (voice.md rule 5) after the contacts, where it doesn't push the next step down. The line is written for the prototype. It is not model output, and the prototype bar labels it that way.
- **Reminder row.** The reminder keeps **Change** on the same row as "We'll remind you to talk to Maria." **Change** now focuses the name field instead of the step 1 heading.
- **Screen colors.** A labeled control at the bottom of each screen, described in the dark mode section below.

Where **Get guidance** ends on the chosen paste screen without the notice, Identity 3, from `checks.json` → `noticeRemoval`:

| Case | Get guidance bottom | First view |
|---|---|---|
| 390x844, 375x667 or 320x568 phone, Maria named | 494 px | above on all three |
| Same phones, helper skipped | 407 px | above |
| 390x844 or 375x667 after typing the 214-character USPS text | 619 px | above |
| 640x450 (200% zoom emulation), Maria named | 455 px | 5 px below |
| 390x844 with 200% text | 1157 to 1496 px | below |

With the notice, the 375x667 phone was 24 px below the fold and both phones were below it after a paste. A real phone browser shows less than the viewport height once its toolbars and keyboard are open, so the build should still measure **Get guidance** after a real paste.

## Motion

Motion only answers a person's action (R02-F6). Nothing moves on its own, nothing loops, and no step waits for an animation. Each new screen is in the page and focusable as soon as it renders.

Andres asked for the motion to be slightly more noticeable after the first version (2026-11-28). The table shows the current values, with the first version in brackets.

| Trigger | What moves | Timing (measured with `document.getAnimations()`) |
|---|---|---|
| **Next**, **Skip this** | New step fades in from 24 px right (was 12 px) | `enter-fwd`, 280 ms (was 200 ms), `cubic-bezier(0.2, 0.7, 0.3, 1)` |
| **Back**, **Change**, **Check another message** | New step fades in from 24 px left (was 12 px) | `enter-back`, 280 ms (was 200 ms) |
| **Get guidance** | The answer fades from 20% to full opacity (was 35%). It never moves and never starts fully invisible | `enter-answer`, 240 ms (was 160 ms), ease-out |
| Pressing a button | Color eases, the button scales to 96% (was 98%), brightness drops to 88% (was 92%) | 140 ms transition (was 120 ms) |
| Picking a **Screen colors** option | Colors ease to the new theme | 300 ms (was 220 ms), then the easing class is removed |
| An empty **Get guidance** | The error text appears. No shake | none |

The page content sits in one `.stage` element inside `#app`, and the stage is what animates. While a step slides in, `#app` clips sideways overflow, so the 24 px slide never adds a horizontal scrollbar on a 320 px phone or with 200% text. The clip and the animation class are removed when the animation ends, so later overflow checks still see real overflow.

There is no loading state because the prototype answers at once. The real app's wait of about a second needs a static message (R02-F6). That belongs to the build.

### Reduced motion

`prefers-reduced-motion: reduce` removes every animation and transition, including the theme easing and the button scale. The pressed brightness change stays because nothing moves. Focus handling is the same in both modes.

The prototype bar's **Reduce (prototype override)** switch applies the same rules when the device reports no preference, so a reviewer can compare both without changing system settings. It is not a product control. The product follows the device setting only, and the bar prints what the device reports.

Evidence:

- `motion/flow-normal.mp4` (8.6 s) and `motion/flow-reduced.mp4` (9.1 s): recordings at 30 fps, 390x844, of the same flow with Identity 3 and the chosen layouts, using the current motion values. The flow types Maria, presses **Next** and **Change**, presses **Next** again, submits a message, then picks **Dark** and **Light**.
- `motion/flow-normal-frames.png` and `motion/flow-reduced-frames.png`: the first 3 s at 10 frames a second. The normal sheet shows faded, offset frames at each step change. The reduced sheet shows none.
- `checks.json` → `motionRevision`: 23 checks of the current motion (23 pass), including the keyboard flow, sideways scroll during the slide at 320 px and at 200% text, reduced motion, and 60 layout measures that match the earlier run exactly. It also holds animation names, durations and keyframes after each action. Under reduce the list is empty, and no color transitions run during a theme change. The top-level `motion` field holds the first version's values.

The recordings come from headless Chromium's screencast, which drops frames when nothing changes. They show that motion happens and how far it goes. Timing comes from `getAnimations()`.

## Dark mode

The dark palette is a designed slate set, not an inversion. The background is `#121a1d`, raised surfaces `#1a2428`, text `#e8eef0` and secondary text `#b6c3c8`. In dark mode, primary buttons use a light brand tint with dark text. Each risk state keeps its meaning with a dark tinted band and a light edge: high `#3b2619` with edge `#f2a46d`, medium `#342d12` with `#e0c45a`, low `#18301f` with `#84d09a`, and no-risk `#222d32` with `#a9b8bf`. Risk is never color alone. The heading always says "High risk", "Medium risk" or "Low risk", and the AI-unavailable answer says "We couldn't check this message just now."

Behavior, all verified in the browser:

1. With no override, the page starts in the device's scheme (`prefers-color-scheme`) and follows it live when the device changes, without easing.
2. **Screen colors** offers **Device setting**, **Light** and **Dark** as a native radio group. Arrow keys and clicks both work, and focus stays on the option. No icons.
3. **Light** or **Dark** overrides the device. Device changes are ignored while an override is set.
4. **Device setting** returns to the device's current scheme at once and resumes following it.
5. The choice lives in memory only. A reload returns to **Device setting**. The `theme=` hash parameter is for review links: the page reads it on load, then removes it from the address. Production persistence is a U7 decision.

Dark mode is a preference. It isn't an accessibility fix by itself, and the light theme stays the default for a device with no preference.

## Measured results

These results come from one run in a managed headless Chromium (Puppeteer page) against the local server. `checks.json` holds the raw output. That run came before the motion was made more noticeable. The later edit changed only motion values and wrapped the page content in `.stage`. The 23 checks in `motionRevision` ran after that edit, and their 60 layout measures match this run exactly.

- **Interactions: 49 of 49 pass.** The keyboard covers the named path: Tab reaches the name field, then **Next**, Enter moves to step 2, and focus lands on the heading. Tab order on step 2 is box, **Change**, **Get guidance**, **Back**, then **Screen colors**. Empty submit shows "Paste the message, or tell us what happened, first.", sets `aria-invalid` and focuses the box. **Change** keeps Maria and focuses the name field. **Back** focuses the step 1 heading. **Skip this** leaves no name in the reminder or the notice. Local submit focuses the verdict heading and shows the prototype note. **Check another message** clears the box. Nine of the screen-change checks also record that focus sits on a connected, visible element, and all nine do. The guidance checks cover all ten state and layout pairs: the AI-unavailable answer never shows a risk level, the low answer never says "safe", and no answer has an exclamation mark. Theme, motion, prototype-bar and link checks are listed above and in `checks.json`.
- **No network.** The whole keyboard flow made one request, the page itself. Nothing went to `/api/guidance` or any other host.
- **Text size.** The smallest text in the app area is 18 px in every identity, theme, state and viewport measured.
- **Contrast** (text color against its composited background). The lowest ratio in the proposed screens is 6.93:1, the Identity 3 wordmark in light mode. The lowest in dark mode is 8.35:1. The lowest anywhere is 5.87:1, white "Medium" on the scale of A as chosen, which compact A removes. Focus rings measure 13.5:1 or more against the background they sit on, at 83 Tab stops across all identities and both themes. Each ring is a solid 3 px outline.
- **Logo shapes** (logos are exempt from contrast rules, so this is for information): the Identity 1 note is 8.25:1 light and 9.3:1 dark. The Identity 3 tile is 6.93:1 and 10:1. The decorative parts are fainter: the back note and fold of Identity 1 are 2.06:1 in light, and the back bubble of Identity 3 is 2.73:1 in dark. The Identity 2 rules are 9.15:1 and 9.71:1.
- **Targets.** The smallest target is the **Device setting** option at 151 by 44 px. Main buttons are 59 px tall.
- **Reflow.** No horizontal scrolling at 320 px, at 640x450 or with text at 200%, for every identity, both themes and step 1, the paste screen, two answers and the logo sheet. The first run found the Identity 1 wordmark overflowing at 200% text and the large logos on the sheet overflowing at 320 px. The wordmark now wraps, and the sheet's logos scale with the viewport. The rerun is clean.
- **Dark and light layouts are identical.** Every measured action position is the same in both themes.

Where the main action ends on a phone, for Identity 2 in compact A. The heading faces wrap differently, so Identities 1 and 3 differ by up to 40 px (for example, the AI-unavailable answer ends at 421 px for Identity 1 and 386 px for Identity 3 on a 390x844 phone). Every identity lands on the same side of the fold as Identity 2 on both phones. `checks.json` → `measures` has every value.

| Screen | 390x844 | 375x667 |
|---|---|---|
| Step 1, **Next** | 594, above | 625, above (the original was 2 px below) |
| Paste as chosen, **Get guidance** | 918, below | 918, below |
| Paste tightened, Maria named | 665, above | 691, below by 24 (19 for Identities 1 and 3) |
| Paste tightened, skipped | 578, above | 578, above |
| Answer, high from a call, next step | 489, above | 489, above |
| Answer, low, next step | 590, above | 653, above (701 and below with the scale) |
| Answer, AI unavailable, next step | 391, above | 426, above |

At 320x568 the next step of the high and AI-unavailable answers is above the fold, and both onboarding actions are below it. At 640x450 the high answer's next step ends 8 px below the fold for Identity 2 and 3 px below for Identity 1. Identity 3's shorter header keeps it above.

## Limits of this check

- Headless Chromium on macOS only. Safari on iPhone, Android browsers and screen readers were not tested. `field-sizing: content` is Chromium-only. Other browsers keep a fixed four-line box that the person can resize.
- The heading faces are macOS system fonts. Other systems fall back to the fonts listed in the identity table, and those fallbacks were not rendered.
- 640x450 emulates a 1280x900 window at 200% by viewport size, and "200% text" doubles the root font size. Neither is a browser zoom setting.
- Contrast is computed from computed colors, compositing semi-transparent backgrounds. It ignores gradients, shadows and element opacity, and it measures after animations end. It is not an axe run, and this is not a WCAG audit. P1 and P7 still need their checks on production.
- The motion recordings drop frames during idle periods. They show what moves, not exact timing.

## Carry to the build (U7)

- Build Identity 3, Talk it over: the speech-bubble tile, deep teal `#155e63` (dark `#86d0cc`) and a humanist sans for headings. The tile doubles as the browser tab and home-screen icon. Check that the teal brand and the low-risk green (`#2d6a3e` edge, `#dceedf` band) read as different colors on a real phone. Seravek is an Apple font, so check the heading fallback on Android and Windows.
- Adopt the tightened paste screen and compact A with "You did the right thing by checking." (chosen by Andres). The build should measure **Get guidance** after a real paste, not only on an empty screen.
- Persisting **Screen colors** across visits needs storage, and that is a D3 persistence question. The prototype deliberately forgets the choice on reload.
- A calm, static waiting message for the real request (R02-F6).
- No privacy notice on the paste screen (Andres's decision). The README's "Privacy and limits" section discloses what happens to a message. That removes no data flow: `src/lib/get-guidance.ts` lines 104–105 still send the first name and the trusted person's name to Gemini, and the message goes unmasked. Removing names from the prompt, error-log snippets, personal data in pastes and regional availability remain U7 release decisions (R03-F1, R03-F6, R03-F8).
- Still U6 candidates, not built here: tap-to-call numbers, a way to share the answer with the helper, **Try again** on the AI-unavailable answer, and the no-AI warning-sign check.

## Screenshots

All files are in `screenshots/`. Phone shots are 390x844 at 1x with the prototype bar hidden unless noted. `checks.json` → `shots` has a note for every file.

| What | Files |
|---|---|
| Every identity, light and dark | `id<1\|2\|3>-<light\|dark>-ob1-phone.png` (step 1), `…-ob2-named-phone.png` (paste, Maria), `…-g-high-call-phone.png` and `…-phone-full.png` (answer) |
| Logo sheets | `logos-light.png`, `logos-dark.png` |
| Identity 2, every answer, both themes | `rec-<light\|dark>-g-<high-call\|high-text\|medium\|low\|fallback>-phone-full.png` |
| Helper skipped | `rec-<theme>-g-medium-skipped-phone-full.png`, `rec-<theme>-g-fallback-skipped-phone-full.png`, `rec-<theme>-ob2-skipped-phone.png` |
| Error and focus | `rec-<theme>-ob2-error-phone.png`, `rec-<theme>-ob2-focus-phone.png` |
| Proposals against the chosen layouts | `rec-light-ob2-orig-named-phone.png`, `rec-light-ob2-tight-named-375x667.png`, `rec-light-ob2-tight-pasted-phone.png`, `rec-light-g-orig-high-call-phone.png`, `rec-light-g-orig-low-375x667.png`, `rec-light-g-compact-low-375x667.png` |
| Local submit with the prototype note and bar | `rec-light-local-submit-phone-full.png` |
| Desktop, 1280x900 with the bar | `rec-<theme>-ob1-desktop.png`, `rec-<theme>-g-high-call-desktop.png` |
| 320 px, 200% text, 640x450 | `rec-light-<ob1\|ob2\|g-high-call>-320.png`, `rec-dark-…-text200.png`, `rec-light-…-640x450.png` |
| Overview page | `overview-desktop.png` |
