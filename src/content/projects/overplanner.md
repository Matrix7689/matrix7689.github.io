---
# Facts from the Overplanner repo (README.md, docs/DETAILS.md, CHANGELOG.md, package.json) and Jay's brief; see docs/reports/overplanner-project.md. Summary is (proposed).
# Updated Jan 1, 2027 from the README and commits up to f2f818f (CHANGELOG 0.30.0): phone view, Undo, Dashboard layouts, icons, ReactBits controls.
# The repo is public and the app was built with AI-assisted (vibe) coding: both confirmed by the December 2026 resume.
# No live demo: the app is self-hosted, so there is no `live` link. No version number or last-updated date: it is still in development.
title: Overplanner
summary: A self-hosted task and notes app, an alternative to Google Keep, with plain JSON file storage, a phone view and offline phone capture.
year: 2026
stack: [TypeScript, React, Vite, Tailwind CSS, ReactBits, Express, Zod, PWA]
context: Personal project · self-hosted
license: MIT
builtWith: Claude (vibe coded)
links:
  github: https://github.com/Matrix7689/overplanner
cover: ../../assets/projects/overplanner/dashboard.png
# Screenshots from the repo's docs/ folder (README), with demo data. Alt text describes only what is visible in each image.
gallery:
  - src: ../../assets/projects/overplanner/dashboard.png
    alt: "The Overplanner dashboard in dark mode, Grid layout: the date and time, a pie chart of open tasks by category, cards for 71 open tasks, 8 pinned and 3 in the Inbox, a quick-add box, and category cards such as Friends, Family and Shopping listing their tasks."
  - src: ../../assets/projects/overplanner/dashboard-agenda.png
    alt: "The dashboard in the Agenda layout: tasks under Overdue, Today and This week with their category labels and due dates, then Pinned and Recently added, with a No date column counting undated tasks per category."
  - src: ../../assets/projects/overplanner/task-editor.png
    alt: "A task editor dialog over the Compact list dashboard, for Book a table for Maya's birthday: a details box, a due date, a checklist, a Friends category and a tags field, with pin, copy, done and delete buttons."
  - src: ../../assets/projects/overplanner/results.png
    alt: "The Results page: 10 tasks completed this week and 34 all time, a bar chart of the last 14 days, and completed tasks by category as a pie chart and bars, beside a sidebar of categories and lists with their icons."
  - src: ../../assets/projects/overplanner/phone-home.png
    alt: "The phone view's Home: a search box, Overdue, Today and Pinned counts, one row per category with its next task, and a bottom bar with Home, Agenda, an add button, Inbox and Browse."
  - src: ../../assets/projects/overplanner/phone-agenda.png
    alt: "The phone Agenda: tasks under Overdue, Today and This week, each with its category and due date, some pinned."
  - src: ../../assets/projects/overplanner/phone-add.png
    alt: "The phone Add sheet over the Browse page: Task and Note buttons, a What needs doing box, Today, Tomorrow, Pick a date and Other choices, the note It will go to the Inbox, and an Add task button."
  - src: ../../assets/projects/overplanner/phone-capture.png
    alt: "The phone capture screen in dark mode: a text box reading Add a task, note or link, Task and Note buttons, an Add button and the message All sent to your Inbox."
featured: true
# order 0: listed first (Jay).
order: 0
---

Started in October 2026 and still in development. Open source on GitHub under the MIT license.

## Features

- Built tasks with due dates, notes, checklists and pins, with categories and lists that have their own icons and colors and are suggested as you type.
- Added a dashboard with three layouts: a grid of cards, an agenda by due date, or a compact list. Cards and rows can be dragged to reorder.
- Included a calendar, a Results page with progress charts, and search across everything (`Ctrl+K`).
- Added Undo for 6 seconds after completing, archiving, deleting or filing an item, with a button or `Ctrl+Z`.
- Added light and dark modes, theme presets such as Mocha, Deep Ocean and Midnight, and custom colors.
- Checked the theme colors against WCAG AA contrast.
- Rebuilt checkboxes, switches, sliders, menus and tooltips on ReactBits components, which stay still when the device asks for reduced motion.
- Offered a choice of seven fonts, six of them bundled with the app so they work offline.

## Phone view

- Gave phones their own view, with a bottom bar and a Home that has one row per category, plus Overdue, Today and Pinned filters.
- Added an Agenda, a full-screen editor, an Add sheet with due dates and one-tap filing from the Inbox.
- Added swipe actions: right to complete a task, left to pin or delete it.
- Made it installable on the home screen. When the PC is off, it shows a page with Retry and a link to Capture, and reopens by itself once the connection is back.
- Turned off the moving background on phones to save battery.

## How suggestions work

Keyword rules run first. Optional AI suggestions use TypeSafe AI and are off unless an API key is set. When they are enabled, the text being classified is sent to that service.

Saving never waits on the AI call. If the call fails or times out, the keyword guess is used.

## Your data

- Stored all data in plain JSON files in a local `data/` folder, which is git-ignored.
- Wrote files atomically (temp file, then rename) and validated every read and write.
- Backed up automatically every 6 hours to any chosen folder, including a Google Drive for desktop folder, keeping the newest 28 snapshots by default.

## Phone capture

The capture app lives at `/capture/` on the same server.

- Built an installable PWA that works offline, holding items in a queue on the phone until they can be sent.
- Sent items one way, from the phone to the PC's Inbox.
- Received items from Android's share menu.
- Connected the phone and PC privately over Tailscale, so nothing is exposed to the internet.

## Importers

- Added importers for Google Keep (Takeout) and WhatsApp exports.
- Made the importer a dry run unless `--apply` is passed, and safe to re-run without creating duplicates.
- Added a secret scan that withholds anything that looks like a password or code.

## How it was built

Built with Claude through AI-assisted (vibe) coding: the app was described in plain language and built through conversation, with Claude writing the code.
