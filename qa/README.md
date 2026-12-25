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

Run locally on 23 December 2026, in Chrome on Windows. All names are made up.

| ID | Situation | Expected | Result |
|---|---|---|---|
| QA-01 | Unfinished report, same area and aid type | First submit warns and adds nothing. Second adds one report, still there after reload | Pass |
| QA-02 | Area typed as `  DEMO area 1 ` | Still warns | Pass |
| QA-03 | The earlier report is Distributed | No warning | Pass |
| QA-04 | Quick double-click on Submit | Warns and adds nothing | Pass |

## Finding: the warning is easy to skip with the keyboard

The button that confirms is the same button that submits.

- **Double-click is safe by luck.** The warning pushes the button down (173 px in my run), so the second click misses it. A layout change could remove that protection. QA-04 would catch it.
- **Pressing Enter twice adds the duplicate.** I saw this in a separate check. It is not in the automated tests, because the expected behaviour is a product decision.

**Suggestion:** use a separate "Add anyway" button to confirm.

## What this does not cover

- Areas with different spellings, or the same area in Arabic and English
- Two people on two devices. The prototype does not share data.
- Mobile layout and other browsers
