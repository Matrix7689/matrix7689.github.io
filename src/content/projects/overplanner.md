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
# after: the body heading each shot follows (blog style); the three phone shots share one row.
gallery:
  - src: ../../assets/projects/overplanner/dashboard.png
    after: "top"
    alt: "The Overplanner dashboard in dark mode, Grid layout: the date and time, a pie chart of open tasks by category, cards for 71 open tasks, 8 pinned and 3 in the Inbox, a quick-add box, and category cards such as Friends, Family and Shopping listing their tasks."
  - src: ../../assets/projects/overplanner/dashboard-agenda.png
    after: "Features"
    alt: "The dashboard in the Agenda layout: tasks under Overdue, Today and This week with their category labels and due dates, then Pinned and Recently added, with a No date column counting undated tasks per category."
  - src: ../../assets/projects/overplanner/task-editor.png
    after: "How it was built"
    alt: "A task editor dialog over the Compact list dashboard, for Book a table for Maya's birthday: a details box, a due date, a checklist, a Friends category and a tags field, with pin, copy, done and delete buttons."
  - src: ../../assets/projects/overplanner/results.png
    after: "Your data"
    alt: "The Results page: 10 tasks completed this week and 34 all time, a bar chart of the last 14 days, and completed tasks by category as a pie chart and bars, beside a sidebar of categories and lists with their icons."
  - src: ../../assets/projects/overplanner/phone-home.png
    after: "Phone view"
    alt: "The phone view's Home: a search box, Overdue, Today and Pinned counts, one row per category with its next task, and a bottom bar with Home, Agenda, an add button, Inbox and Browse."
  - src: ../../assets/projects/overplanner/phone-agenda.png
    after: "Phone view"
    alt: "The phone Agenda: tasks under Overdue, Today and This week, each with its category and due date, some pinned."
  - src: ../../assets/projects/overplanner/phone-add.png
    after: "Phone view"
    alt: "The phone Add sheet over the Browse page: Task and Note buttons, a What needs doing box, Today, Tomorrow, Pick a date and Other choices, the note It will go to the Inbox, and an Add task button."
  - src: ../../assets/projects/overplanner/phone-capture.png
    after: "Phone capture"
    alt: "The phone capture screen in dark mode: a text box reading Add a task, note or link, Task and Note buttons, an Add button and the message All sent to your Inbox."
featured: true
# order 0: listed first (Jay).
order: 0
---

Started in October 2026 and still in development. Open source under the MIT license.

## Features

- Built tasks, notes, checklists and pins, with categories and lists that are suggested as you type.
- Added three dashboard layouts (grid, agenda and compact list), with drag to reorder.
- Included a calendar, progress charts, search across everything (`Ctrl+K`) and Undo for 6 seconds after completing, archiving or deleting.
- Added light and dark modes, theme presets, custom colors checked against WCAG AA contrast, and seven fonts, six bundled for offline use.
- Rebuilt the controls on ReactBits components, which stay still when the device asks for reduced motion.

## Phone view

- Gave phones their own view: a bottom bar, a Home with one row per category, an Agenda, an Add sheet with due dates and one-tap filing from the Inbox.
- Added swipes to complete, pin or delete a task.
- Made it installable on the home screen, with a Retry page when the PC is off.

## How suggestions work

Keyword rules run first. Optional AI suggestions use TypeSafe AI, off unless an API key is set; the text being classified is then sent to that service. Saving never waits on the AI call; if it fails or times out, the keyword guess is used.

## Your data

- Stored everything in plain JSON files, written atomically and validated on every read and write.
- Backed up every 6 hours to any folder, including Google Drive for desktop, keeping the newest 28 snapshots.
- Added importers for Google Keep and WhatsApp, safe to re-run, with a dry run by default and a scan that withholds anything that looks like a password.

## Phone capture

- Built an installable PWA at `/capture/` that works offline, queuing items until they reach the PC's Inbox.
- Received items from Android's share menu.
- Connected the phone and PC privately over Tailscale, so nothing is exposed to the internet.

## How it was built

Built with Claude through AI-assisted (vibe) coding: the app was described in plain language and built through conversation, with Claude writing the code.
