# Tadmon Gaza — تضامن غزة

A prototype for recording in-kind aid reports and warning when two reports may cover the same need.

> **Prototype:** reports are saved in one browser only (LocalStorage). They are not shared between teams or devices.

[QA case study](qa/README.md) · [Run the QA example](qa/README.md#run-it)

![Duplicate warning, shown with made-up data](qa/images/duplicate-warning.png)

## QA focus: the duplicate warning

A wrong duplicate sends aid twice to one area while another waits, so this is the first thing I tested.

| Case | Result |
|---|---|
| Same area and aid type: first submit warns, second adds one report | Pass |
| Extra spaces or capital letters in the area | Pass |
| The earlier report is already distributed: no warning | Pass |
| Same area in another Arabic spelling, such as `غزة` and `غزه` | Pass after a fix |
| Quick double-click on Submit | Pass, but only by luck |

Why "by luck", and how pressing Enter twice skips the warning: [full case study](qa/README.md).

## Features

- Add an aid report with name, aid type, area, status and details
- Move a report through Available, In Progress and Distributed
- Search and filter reports
- See statistics, a list of organizations and an archive

## Run the app

You need Node.js 22.13 or newer.

```bash
git clone https://github.com/RosanAbuKwaik/tadmon-Gaza.git
cd tadmon-Gaza
npm install
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

## Built with

React, Vite and Lucide icons.

## Developer

Rosan Abukwaik · [LinkedIn](https://www.linkedin.com/in/rosanabukwaik)
