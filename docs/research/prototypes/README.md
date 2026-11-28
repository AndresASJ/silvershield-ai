# U5 screen prototypes: onboarding (D1) and guidance (D2)

Throwaway HTML for choosing the two screens. Nothing here is imported into `src/`, and nothing calls `/api/guidance` or Gemini. Answers come from saved production runs in `fixtures/runs/`. The one exception is the medium answer, which no run has produced. It is hand-written from the `family_emergency` playbook entry and labeled that way on the page.

Status: Andres chose onboarding B and guidance A on 2026-11-28, after viewing the three alternatives of each. That first pick did not cover the two changes recommended for A below (dropping the scale, adding the closing line). Later the same day, after the follow-up pass in [`refinement/`](refinement/README.md), he approved both changes as compact A, along with the tightened paste screen and Identity 3 (Talk it over). Everything else in this file is the record of the original comparison and is unchanged.

## Open it

```sh
python3 -m http.server 4315 --bind 127.0.0.1 --directory docs/research/prototypes
```

Then open http://127.0.0.1:4315/. The root page links both switchers:

- `onboarding/index.html`: variant buttons A, B and C, plus **Start over**.
- `guidance/index.html`: layout buttons A, B and C, five answer buttons (high from a described call, high from a pasted text, medium, low, AI unavailable), and a helper toggle (named Maria, or skipped). Each answer shows where it came from and the message that was checked.

Add `chrome=0` to the URL hash to hide the dark prototype bar, for example `guidance/index.html#v=b&s=medium&helper=0&chrome=0`.

## What each variant tested

### Onboarding

| Variant | Question it tests | Screens before the paste box |
|---|---|---|
| A. One screen | Can we collect nothing up front? The paste box is the landing screen. The trusted person is an optional field under it. | 1 |
| B. Trusted person first | Does the trusted person earn a screen of its own, with a reason and an equal **Skip this**? | 2 |
| C. How it reached you | Does asking "text, email, call or letter" first make describing a call as natural as pasting a text? | 2 |

No variant asks for a first name. `users.md` lists no answer it changes, and today the app sends it to Gemini (R03-F6). All three meet P1 (3 screens or fewer).

All three paste screens carry the same privacy notice, worded for the app as deployed at `4b375a8`: "We send what you write on this page to Google's AI to check it. Google may use it to improve its AI, and people at Google may read it. Leave out passwords and account numbers." In B the trusted person's name is typed on the earlier screen, so B's notice names it: "We send what you write here, and the name Maria, to Google's AI…". The notice is disclosure only. It does not address Google's instruction not to send personal information (R03-F1). That remains a U7 release decision. If U7 stops sending names to Gemini, the name clause goes.

### Guidance

| Variant | Question it tests |
|---|---|
| A. Labeled sections | SilverShield's answer format (KB-F2) with headings: a risk band with a low, medium and high scale, then **What it is**, **What to do now**, **Then**, and **Who can help**. |
| B. A calm note | The same content as a short note from a calm person (KB-F3): serif type, a small risk label, no section headings, the action set apart with a rule, the helper named in the text, and "You did the right thing by checking." at the end. |
| C. One step at a time | "One action per screen" taken literally: the verdict and first action, then one card per extra step, then who can help, with **Next** and **Back**. |

Every layout shows all five answers. The AI-unavailable answer never shows a risk level (checked below). The low answer never says "safe". The trusted-person toggle swaps "Maria" for "someone you trust", which is what the server writes today.

## Measured checks

`checks.json` holds every number below. It comes from one scripted run in headless Chromium (Puppeteer), driven against the local server after the last prototype edit. It has 67 layout measurements and 21 interaction checks.

- **Text size.** The smallest text inside the app area is 18 px at default size, in every variant and state. The prototype bar is excluded.
- **Contrast.** The lowest ratio is 5.87:1: white "Medium" on the medium scale in guidance A. Everything else is 6.25:1 or higher. The script computes each text node's color against its nearest opaque background. It ignores gradients and is not an axe run.
- **Targets.** Main buttons are 59 px tall and the onboarding C choices are 67 px. The smallest target is B's **Change** link at 68 by 47 px.
- **Reflow and zoom.** The first screen of each onboarding variant and the high-call answer in each guidance layout were measured at 320 px wide, at 640 by 450 (a 1280 by 900 window at 200% zoom), and on a 390 px phone with text at 200% (root font size doubled). The first run found horizontal scrolling in two places at 200% text: guidance A's risk scale and the `reportfraud.ftc.gov` line in B. Wrap rules fixed both. The rerun shows no horizontal overflow on any measured screen, including C's contact card at 200% text.
- **Keyboard and flows.** 21 of 21 checks passed. Tab order follows the screen. Focused buttons and choices show a solid outline. Pressing Enter with an empty box shows "Paste the message, or tell us what happened, first." and moves focus to the box. Each screen change moves focus to the new heading. B's **Back** keeps the typed name, and **Skip this** leaves no name in the reminder or the notice. C's call choice opens "What did the caller say?". In guidance C, Tab and Enter walk the cards from 1 of 4 to 4 of 4, and **Back** returns to 3 of 4. The switchers keep the chosen answer and helper setting.

Where the main action lands. "Above" means visible without scrolling.

| Screen | 390x844 phone | 375x667 phone | 640x450 (200% zoom) | 320x568 | Phone, text 200% |
|---|---|---|---|---|---|
| Onboarding A, **Get guidance** | below (1123 px) | below | below | below | below |
| Onboarding B step 1, **Next** | above | below by 2 px | below | below | below |
| Onboarding C step 1, first choice | above | above | above | above | below |
| Guidance A, next step | above in all 5 answers | above in 4 of 5 (low ends at 690 px) | below by 9 px | below by 23 px | below |
| Guidance B, next step | above in all 5 | above in all 5 | above | above | below |
| Guidance C, next step | above in all 5 | above in all 5 | above | above | above |

On every variant's paste screen, **Get guidance** sits below the fold on a 390 px phone (960 to 1123 px). The textarea, the trusted-person field and the notice take the space.

Where the trusted person's line lands on a 390x844 phone, from `helperPlacement` in `checks.json`:

- A: "Talk to Maria before you do anything." ends at 812 px, above the fold.
- B: the same line ends at 804 px, above the fold.
- C: the line is not on the first card at all. It appears on the last card, 3 taps in for the high call answer and 4 taps in for the AI-unavailable answer. The vetted contacts are on that card too.

## Visual observations

These are judgments from the screenshots, not measurements.

- Onboarding A reads like the current skeleton. The trusted-person field sits below a large empty box and is easy to miss.
- Onboarding B asks one thing per screen, and the reason ("Scammers often say 'don't tell anyone'") sits right next to the question (R01-F7, R02-F8).
- Onboarding C's first screen is the calmest of the three: four large choices and nothing to type. Its call screen, "Tell us about the call" with "What did the caller say?", invites a description better than a generic paste label (R01-F3).
- Guidance A's band and headings make the answer quick to scan, and the boxed next step is unmistakable. The low, medium and high scale repeats the heading and costs 48 px.
- Guidance B feels the most human. Without headings, the extra steps and contacts blend together when the whole page is read.
- Guidance C's first card is the clearest single screen. It hides the trusted person, the strongest-evidence part of the answer, behind several taps.

## Recommendation (before Andres's choice)

**D1 onboarding: B, trusted person first.**
- The named helper has the strongest evidence of any field (R01-F7). It is the first line of every assessed answer ("Talk to Maria before you do anything."). A screen of its own lets us say why we ask (R02-F8), and **Skip this** is the same size as **Next**.
- Collect no first name.
- Keep the call invitation on the paste screen ("For a call, write what the caller said."). Don't add C's channel question in the baseline. It needs an API field or a message prefix (U7), costs a tap, and Gemini can usually tell the channel from the text (`users.md`) [INFERENCE, med].
- Tradeoff: one more screen than A before the paste box. A gets there in one screen but leaves **Get guidance** below the fold on every viewport tested.
- Build note: B's paste screen still puts **Get guidance** below the fold on a 390 px phone (960 px). The build should test a shorter box or notice.

**D2 guidance: A, labeled sections, with two changes from the other variants.**
- Headings match SilverShield's "what it is, what to do, who can help" (KB-F2). W3C's older-user guidance asks for headings and vertical lists (R02-F5). A and B both show the trusted person on the first phone screen. C does not.
- Change 1: drop the low, medium and high scale. It repeats the heading, and its 48 px is the gap that pushes A's next step below the fold at 640x450 (by 9 px), at 320 px (by 23 px), and on the low answer on a 375x667 phone (by 23 px). [INFERENCE, high] from the measured heights: removing 48 px brings all three above the fold.
- Change 2: take B's closing line, "You did the right thing by checking." (voice.md rule 5).
- Tradeoff: B is calmer and kept its action above the fold everywhere except text at 200%. C keeps the action visible even there. Andres may weigh feel over scanning.

**Andres's choice (2026-11-28): onboarding B, guidance A.** He then asked for a stronger logo, a livelier feel and dark mode. Those are compared in [`refinement/`](refinement/README.md), inside B and A, with the original files here left as they were. From the refinement he chose Identity 3 (Talk it over), the tightened paste screen and compact A, which drops the scale and adds the closing line.

## Carry to U6 and U7

- The response's `whoCanHelp` is one string today. All three layouts show contacts as a list (name, number or site, and the playbook's "use" line), so U7 decides whether the API returns a list.
- The saved high-call answer leads with "Don't send money." The playbook step is "Don't send money. Hang up, or say you'll call back." U4 asks calls to lead with "Hang up" (R01-F7). This is a U7 wording check.
- The same answer calls it "a family emergency scam". voice.md asks to describe what happened, not the category. This is a U7 wording check.
- No fixture produces a medium answer. U7 should add an ambiguous fixture, like the "new number" text used here.
- Privacy: stop sending names to Gemini, and keep the notice true to what the code sends (R03-F6, R03-F8). Personal data in pastes, error-log snippets and regional release limits stay U7 decisions. The notice does not settle them.
- U6 candidates seen while building, none of them built: tap-to-call numbers, a way to show the answer to the helper, follow-up questions for a vague description, a **Try again** button on the AI-unavailable answer, and the no-AI warning-sign check for that answer.

## Limits of this check

- Headless Chromium only. Safari on iPhone, Android and real screen readers were not tested.
- The 200% zoom result is emulated by the CSS viewport size, and the text-only 200% result by doubling the root font size. Neither is a browser zoom setting.
- Guidance B's serif font is Iowan Old Style on macOS. Other systems fall back to Charter, Palatino or Georgia, which were not checked.
- This is not a WCAG audit. P7 still needs its axe run and manual keyboard pass on production.

## Screenshots

All files are in `screenshots/`. Phone shots are 390x844 with the prototype bar hidden. Desktop shots are 1280x900 with the bar visible. `-full` means full page. `checks.json` has a note for every file.

| What | Files |
|---|---|
| Onboarding first screens | `ob-a-1-phone.png`, `ob-b-1-phone.png`, `ob-c-1-phone.png`, each with `-phone-full`, `-desktop`, `-zoom200` and `-text200` versions |
| Onboarding A flow | `ob-a-error-phone.png` (empty submit), `ob-a-stub-phone.png` (prototype stop) |
| Onboarding B flow | `ob-b-2-phone.png` (named Maria), `ob-b-2-skip-phone.png` (skipped), `ob-b-stub-phone.png` |
| Onboarding C flow | `ob-c-2-call-phone.png`, `ob-c-2-text-phone.png`, `ob-c-stub-phone.png` |
| Guidance, every layout and answer | `g-<a\|b\|c>-<high-call\|high-text\|medium\|low\|fallback>-phone.png` (first screen) and `…-phone-full.png` |
| Guidance with the helper skipped | `g-a-medium-noHelper-phone-full.png`, `g-b-…`, `g-c-…` |
| Guidance desktop and zoom | `g-<a\|b\|c>-high-call-desktop.png`, `-zoom200.png`, `-text200.png` |
| Guidance C cards 2 to 4 | `g-c-high-call-step2-phone.png`, `-step3-`, `-step4-` |
| Root page | `index-phone.png` |
