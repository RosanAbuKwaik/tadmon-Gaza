# QA case study: the duplicate warning

**Question:** can someone add a duplicate aid report without noticing the warning?

## Run it

You need Node.js 22.13 or newer and Google Chrome.

```sh
npm install
npm run qa
```

To open the report: `npx playwright show-report qa/report`

## Results

Run locally on 27 December 2026, in Chrome on Windows. All names are made up.

| ID | Situation | Expected | Result |
|---|---|---|---|
| QA-01 | Unfinished report, same area and aid type | First submit warns and adds nothing. Second adds one report, still there after reload | Pass |
| QA-02 | Area typed as `  DEMO area 1 ` | Still warns | Pass |
| QA-03 | The earlier report is Distributed | No warning | Pass |
| QA-04 | Quick double-click on Submit | Warns and adds nothing | Pass |
| QA-05 | Same area in 11 other spellings, such as `غزة` and `غزه`, or `شارع ٥` and `شارع 5` | Still warns | Pass after a fix |
| QA-06 | Areas that only look close, such as `شارع 5` and `شارع 15` | No warning | Pass |
| QA-07 | Search in another spelling | Finds the report and shows it as typed | Pass after a fix |

## Finding 1, fixed: another spelling skipped the warning

The app compared areas letter by letter, so `غزة` and `غزه` were two areas. All 11 spellings in QA-05 were added with no warning, and search missed them too.

The app now compares a simplified form of the text. Reports are still saved and shown exactly as typed.

**Trade-off:** a few different words also become the same, such as `كرة` and `كره`. Here that only shows a warning, and a second submit still adds the report.

## Finding 2, open: the warning is easy to skip with the keyboard

The button that confirms is the same button that submits.

- **Double-click is safe by luck.** The warning pushes the button down (173 px in my run), so the second click misses it. A layout change could remove that protection. QA-04 would catch it.
- **Pressing Enter twice adds the duplicate.** I saw this in a separate check. It is not in the automated tests, because the expected behaviour is a product decision.

**Suggestion:** use a separate "Add anyway" button to confirm.

## What this does not cover

- The same area in Arabic and English, typing mistakes, or a short and a full name for one area
- Filtering by organization, which still needs the exact name
- Two people on two devices. The prototype does not share data.
- Mobile layout and other browsers
