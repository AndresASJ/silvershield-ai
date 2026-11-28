# R02: Reading and accessibility needs of older adults

Unit U4, 2026-11-28. Feeds U5 (screen prototypes), P7 (18 px body text, WCAG 2.2 AA contrast, keyboard) and `docs/kb/users.md`.

Sources saved under `docs/kb/scams/sources/` with the other U0 accessibility page (`wcag22-contrast-minimum.md`, KB-F16). W3C's older-users pages date from the WAI-AGE project; the literature review is a 2008 Working Draft and is labeled that way wherever it's cited. WCAG 2.2 Understanding pages are current.

**R02-F1: Ageing brings declines in vision (contrast, colour, near focus), dexterity, hearing and short-term memory and attention, and W3C found that its existing accessibility standards cover most older users' needs.**
- Reasoning: P7 is built on WCAG 2.2 AA for this reason. Each decline maps to a screen rule: vision to size and contrast, dexterity to large targets, memory and attention to one task per screen with nothing moving.
- Evidence: [SRC] https://www.w3.org/WAI/older-users/, "Overlapping Needs" and "Background" ("existing international accessibility standards … address most older user needs"). Accessed 2026-11-28. (`wai-older-users.md`)

**R02-F2: WCAG sets no minimum font size. It requires text to resize to 200% without losing content or function, and W3C's guidance for older users adds "large fonts by default" and relative units.**
- Reasoning: P7's 18 px body text is our own threshold, stricter than anything WCAG requires. It has support for older readers (the literature review found size was the main factor in legibility for readers averaging 70). It doesn't replace the 200% zoom check, which P7 doesn't currently name. Recommendation for U7: add "page still works at 200% zoom" to P7's manual pass. Changing P7 needs its own log row; U4 doesn't change it.
- Evidence: [SRC] https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html, SC 1.4.4: "text can be resized without assistive technology up to 200 percent without loss of content or functionality." Accessed 2026-11-28. (`wcag22-resize-text.md`)
            [SRC] https://www.w3.org/WAI/older-users/developing/, "Perceivable": "Many older people require large text due to declining vision, including text in form fields and other controls"; techniques "Using relative font-sizes" and "Providing large fonts by default". Accessed 2026-11-28. (`wai-developing-for-older-people.md`)
            [SRC] https://www.w3.org/TR/wai-age-literature/ (W3C Working Draft, 14 May 2008), section on Bernard, Liao and Mills (2001): 27 participants, mean age 70, "size was the major factor in legibility". Accessed 2026-11-28. (`wai-age-literature-review.md`)

**R02-F3: The AA target-size rule is 24 by 24 CSS pixels, a deliberate compromise. W3C notes that research on touch suggests larger targets, and the AAA rule is 44 by 44.**
- Reasoning: older users lose fine motor control and most use phones (R02-F7). The main button should meet 44 by 44 even though P7 only needs AA. That costs nothing on a one-action screen.
- Evidence: [SRC] https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html, SC 2.5.8: "at least 24 by 24 CSS pixels"; "The majority of this material centers around touchscreen interactions, and suggests relatively large minimum sizes … 2.5.5 Target Size (Enhanced) uses the larger 44 by 44 CSS pixel" measure. Accessed 2026-11-28. (`wcag22-target-size-minimum.md`)
            [SRC] wai-older-users, "physical ability — … difficult to use a mouse and click small targets".

**R02-F4: Older eyes lose contrast sensitivity. AA needs 4.5:1 for body text, and W3C's older-user techniques suggest a light, non-white background for "sufficient but not extreme contrast".**
- Reasoning: P7's AA contrast is the floor (KB-F16). Aim higher for body text (the AAA level is 7:1) and avoid stark pure black on pure white, which the technique list warns against.
- Evidence: [SRC] wai-developing-for-older-people, "Most older people's color perception changes, and they lose contrast sensitivity"; SC 1.4.3 (4.5:1) and 1.4.6 (7:1); technique "Using a light pastel background rather than a white background behind black text". Accessed 2026-11-28. KB-F16.

**R02-F5: Complex sentences, unusual words and jargon are hard for many older readers, who also tend to read the whole page. W3C points to headings, vertical lists and the simplest language the content allows.**
- Reasoning: the base for `voice.md`: no "phishing", "smishing" or "pig butchering" in answers without plain words. Steps go in a numbered list, not a paragraph. WCAG's AAA reading-level rule (lower secondary education) is a useful target even though P7 doesn't require it.
- Evidence: [SRC] wai-developing-for-older-people, "Understandable": "Many older people find it particularly difficult to understand complex sentences, unusual words, and technical jargon"; SC 3.1.5 Reading Level; "Many older people are inexperienced web users … and therefore read the whole page"; technique "Using vertical (bulleted or numbered) lists rather than inline lists". Accessed 2026-11-28.

**R02-F6: Movement, sound, time limits, pop-ups, new tabs and content that changes on its own all distract or lose older users. Changes should happen only when the user asks.**
- Reasoning: matches vision.md (no countdowns, calm pace). For U5: no animation on the verdict, no auto-advancing onboarding, links to FTC and other sites open in the same tab unless the person chooses otherwise, and the answer appears only after the "Get guidance" click. The loading wait (about a second, U2) needs a calm static message, not a spinner that pulses for long.
- Evidence: [SRC] wai-developing-for-older-people: "Some older people are particularly distracted by any movement and sound"; "It takes some older people longer to read text and complete transactions" (SC 2.2.1 Timing Adjustable); "can be confused or distracted by pop-ups, new windows, or new tabs" (SC 3.2.1, 3.2.5); technique "G80: Providing a submit button to initiate a change of context". Accessed 2026-11-28.
            [INFERENCE, med] on spinners: the source names movement generally, not loading indicators specifically.

**R02-F7: 79% of Americans 65 and older own a smartphone, 14% have a cellphone that isn't a smartphone, and 16% rely on a smartphone for internet at home.**
- Reasoning: phone-first layout is right, with the first action visible without scrolling (vision.md). The one in seven with a basic cellphone can't copy a text into a browser easily. For them "describe it" and "show it to your helper" are the real paths (R00-F5, R01-F7).
- Evidence: [SRC] Pew Research Center, "Americans' Use of Mobile Devices in 2026", https://www.pewresearch.org/internet/fact-sheet/mobile/, tables "Who owns cellphones and smartphones?" (Ages 65+: cellphone 96%, smartphone 79%, cellphone but not a smartphone 14%) and "Smartphone dependency by age" (65+, 2026: 16%). Survey Jan 30–June 18, 2026. Accessed 2026-11-28. (`pew-mobile-fact-sheet.md`)
            [INFERENCE, med] on copying from a basic phone.

**R02-F8: Older adults filling in forms resented personal questions asked "for no apparent good reason" and wanted to know their data would stay confidential.**
- Reasoning: the evidence for D1. Ask only what changes the answer, say why next to the field ("so we can tell you who to call"), and say what happens to the message (R03 implication 1). The source is an old study summarised in a 2008 draft, so it supports the principle, not a specific design.
- Evidence: [SRC] wai-age-literature-review (W3C Working Draft, 2008), section 3.6.1 Forms, summarising Lines et al.: "Justification for personal/sensitive questions – the participants resented providing some information for no apparent good reason"; "Security information – how could the users be sure their data would remain confidential?". Accessed 2026-11-28.

**R02-F9: CAPTCHAs are hard for older people with declining eyesight.**
- Reasoning: rules out a CAPTCHA as the D6 abuse control. Throttling belongs on the server (R03, R04 D3 option C).
- Evidence: [SRC] wai-developing-for-older-people: "Older people with declining eyesight may not be able to discern the characters in a CAPTCHA". Accessed 2026-11-28.

## Implications for U5 and P7

- Keep P7 as written. Recommend adding a 200% zoom check (R02-F2). Recommend 44 by 44 for the main button (R02-F3).
- Screens: one action each, steps as a numbered list, labels above fields, a reason next to each onboarding field, no motion, same-tab links (R02-F5, F6, F8).
- Body contrast above AA where the palette allows, on an off-white background (R02-F4).
- No CAPTCHA (R02-F9).

## Open question

**R02-Q1: Does 18 px body text survive the app's real layout at 200% zoom on a 375-pixel-wide phone?** Testable in U5 with the prototypes; not a reading question.
