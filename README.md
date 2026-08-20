# Tadmon Gaza — تضامن غزة

**Tadmon Gaza** is a field coordination platform built for emergency committees and volunteer teams in Gaza to record, track, and manage the distribution of in-kind humanitarian aid — clean water, food, medical supplies, and other essentials.

The core idea is simple: local initiatives and committees can report what aid they have available, track its distribution status in real time, and — most importantly — avoid duplicating support to the same region. By centralizing these reports, the platform helps prevent wasted resources and surfaces which areas are being under-served.

## Tech Stack

- **React** — component-based UI and state management
- **Vite** — fast development server and build tooling
- **Lucide React** — icon set used throughout the interface
- **CSS-in-JS** (scoped inline styles) — custom design system, no external CSS framework
- **Browser LocalStorage** — client-side persistence of reports between sessions

## Features

- **Report submission** — register a new aid report with initiative name, aid type, region, status, and details, with inline field validation.
- **Duplicate detection** — warns the user when a similar, still-active report already exists for the same region and aid type, before letting them confirm and submit anyway.
- **Status tracking** — each report cycles through three stages (*Available → In Progress → Distributed*) with a single click on its status badge.
- **Search & filtering** — filter the report feed by aid type or search by initiative name/region.
- **Statistics dashboard** — visual breakdown of reports by aid type, by status, and by most-active regions.
- **Organizations directory** — automatically aggregates all reporting initiatives, showing their total/active report counts, aid types, and covered regions, with the ability to drill into a specific organization's reports.
- **Archive** — completed ("Distributed") reports are automatically moved to a searchable archive, with the option to restore a report back to "In Progress."
- **Persistent storage** — all data is saved to the browser's LocalStorage so reports survive page reloads.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/RosanAbuKwaik/tadmon-Gaza.git
cd tadmon-Gaza
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5174` (or the port shown in your terminal).

## Developer

**Rosan Abu Kwaik**
📧 rosanabukwaik@gmail.com
