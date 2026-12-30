# NudgeDesk

**Never lose the next step.** A private, local-first response workspace for freelancers, student ambassadors, and community organizers.

> **Live demo:** [NudgeDesk](https://nudgedesk-nine.vercel.app/). Local-first static app; no automatic mail or reminders.

## App preview

Actual browser captures with explicitly fictional example records.

![Desktop response pipeline](docs/desktop.png)

[View the mobile layout](docs/mobile.png)

## Why NudgeDesk?

A mail inbox is great for messages but poor at deciding what to do next. NudgeDesk captures a manual follow-up date, response stage, and next action for each prospect or application. It highlights overdue work when you open the app so you can decide what to do, without sending unwanted messages or pretending you received a reply.

## Who it is for

- **Freelancers:** track website enquiries, clarify requirements, follow up on proposals and maintain handoffs.
- **Campus ambassadors:** record application and response stages without confusing inquiries with submissions.
- **Community organizers:** keep outreach conversations and next steps in one private workspace.

## Core features

- Create and edit opportunities; classify them as Freelance, Ambassador, or Other.
- Stages: To contact, Waiting, Replied, Closed. Dates are calendar dates in your device’s local timezone.
- Due-now and closed views, summary counts, search, and stage/category filters.
- Dedupe organization + opportunity (case and whitespace normalized), and prevent repeated IDs on import.
- Redacted CSV and Markdown omit contact and notes. Free-text organization, role and next action may still identify people; review before sharing.
- Versioned private JSON backup with defensive validation and non-destructive merge.
- Local browser storage, offline application shell, responsive UI, installable PWA manifest, icon and accessible dialog controls.
- Explicit, optional fictional examples; no real prospects or income figures are preloaded.

## How it works

1. Create a follow-up, entering the organization, opportunity, and optional notes.
2. Choose the stage and a manually chosen due date.
3. Open Due now to see overdue or today’s actions. Update the stage after you personally receive a reply.
4. Archive by setting Closed. Keep an export of your records in a safe place.
5. Use Export & backup to download a redacted handoff or private JSON backup. Import merges unique records and skips duplicates.

## Architecture

```mermaid
flowchart LR
    A[HTML UI / CSS] --> B[app.mjs controller]
    B --> C[model.mjs validation / sort / exports]
    B --> D[(localStorage v1)]
    C --> E[CSV / Markdown / JSON files]
    F[Service worker] --> G[Cache Storage app shell]
    G --> A
```

No backend, database service, API key, analytics, mail integration, notifications or external asset requests. Records are stored per browser origin. Downloads are generated locally.

## Run locally

Requires Node.js 20+ for unit tests and Python 3 for serving. No runtime packages.

```sh
npm test
npm start
# open http://localhost:4173
```

Use HTTP localhost or HTTPS for service worker and PWA installation support. For production, run `npm run build` and serve `dist/`, containing only the verified runtime assets. Do not set or expose environment secrets.

## Checks and limits

- 12 Node model unit checks cover due dates, duplicates, validation, backup round-trip, closed-stage handling, ordering and export safety.
- The Chromium browser test passed against the local entry point: fictional sample, due counters, create, persistence, search, edit, dedupe, redacted export, invalid import rejection, valid merge, service-worker offline reload, mobile viewport and no page errors. Browser test source is in tests/browser.cjs and expects Playwright and Chromium. Set CHROMIUM_PATH if the binary is not /usr/bin/chromium. Install through a supported browser was not independently tested.
- 1,000 records and 2 MB backup limits. Invalid incoming backups do not modify storage. Existing records win during merge.
- Not encrypted by the app. Other people using the same browser profile may access records; browser data may be cleared or evicted.
- Offline after a successful cache install; no background reminders or mail sending. Follow-ups are shown only while using the app.
- Not a financial, CRM, or application-submission service. A waiting record does not verify that any external action took place.
