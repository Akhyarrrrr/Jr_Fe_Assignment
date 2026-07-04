# Employee Dashboard

React + TypeScript HR/admin employee dashboard for the RPS Junior Frontend Developer take-home assignment.

The app uses local JSON data only. There is no backend. Leave requests and approval status changes are kept in memory and reset on refresh.

## Demo

- **Live**: [https://jr-fe-assignment-yar.vercel.app/](https://jr-fe-assignment-yar.vercel.app/)
- **Source**: [https://github.com/Akhyarrrrr/Jr_Fe_Assignment](https://github.com/Akhyarrrrr/Jr_Fe_Assignment)

## Features

### Core (Assignment Requirements)

1. **Attendance**: Daily and monthly attendance views, status badges, summary metrics, table, and monthly chart.
2. **Leave Management**: Leave balances, request form with client-side validation, approve/reject flow, request history, and leave distribution charts.
3. **Team Directory + Profile**: Employee search, department/role filters, and per-employee profile details.
4. **Announcements**: Company announcement feed with a Groq-powered summarizer per item.

### Bonus

- **Dark mode**: Toggle with persisted preference and system-theme detection.
- **Responsive design**: Mobile drawer, responsive grids, and table overflow handling.
- **Charts**: Recharts attendance bar chart + custom leave distribution bars.
- **Company Calendar**: Month view for announcements, leave windows, and attendance exceptions.
- **Notifications**: Header notification center with per-item and bulk read controls.
- **Loading states**: Skeleton UI for lazy chart loading and AI summarization.
- **Splash screen**: Short first-session intro overlay before the dashboard.
- **Animations**: Subtle CSS micro motion with reduced-motion support.

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` |
| State | React state, Context API, and `useReducer` where shared feature state is needed |
| Charts | Recharts |
| Icons | lucide-react |
| Font | `@fontsource-variable/outfit` self-hosted font |
| AI | Groq API with `llama-3.1-8b-instant` |

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

For AI summaries, add:

```bash
VITE_GROQ_API_KEY=gsk_...
```

The app still works without the key. The summarizer button is disabled and the rest of the dashboard remains usable.

Security note: `VITE_` variables are exposed in client-side bundles by design. Use a restricted/demo Groq key for this assignment. A production app should move the Groq call behind a backend.

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Architecture

```txt
src/
  components/
    layout/
    ui/
  context/
  data/
  features/
    announcements/
    attendance/
    calendar/
    directory/
    leave/
    profile/
  hooks/
  types/
```

The code follows a feature-based structure. Shared primitives live in `components/ui`, while feature state and UI stay inside their feature folders. Leave state is provided at app level so the notification center can reflect new in-memory leave requests and approval changes.

## AI Feature

`src/features/announcements/summarizeApi.ts` calls Groq's OpenAI-compatible endpoint with this prompt:

```txt
Summarize this company announcement in 1-2 sentences: ...
```

The UI handles missing API keys, loading, successful summaries, and API errors inline.

## Security and Reliability

- `index.html` includes a Content Security Policy, `base-uri`, `form-action`, and `no-referrer` policy.
- The Groq request has a 15 second timeout, trims announcement input, caps prompt content length, and never renders raw API error bodies.
- Leave request text is trimmed, length-limited, and rendered by React as text rather than injected HTML.
- Theme and notification preferences use localStorage defensively so storage failures do not break the UI.

## AI Tools Used

- Claude Code: initial scaffold and feature implementation.
- Codex: UI/UX redesign, responsive polish, accessibility pass, and verification.

## Assumptions

| Assumption | Reason |
| --- | --- |
| HR/admin dashboard | The app manages employee data across the company instead of simulating a logged-in employee. |
| No authentication | Outside the take-home scope. |
| Local JSON only | Matches assignment requirement. |
| In-memory leave submissions and approvals | Demonstrates state flow without adding persistence or a backend. |
| State-based tabs | Keeps the single-page dashboard simple without React Router. |
| One AI feature | Matches the assignment priority and avoids overbuilding. |
| Calendar is read-only | The assignment asks for a dashboard, not scheduling software. |
| Profile is employee detail | There is no auth/current user in the scope. |

## Bonus Coverage

| Bonus | Implementation |
| --- | --- |
| Dark mode | Header toggle with persisted preference. |
| Responsive design | Mobile drawer, responsive grids, and table overflow handling. |
| Charts | Attendance chart is lazy-loaded; leave uses lightweight bar summaries. |
| Calendar | Local-data company calendar. |
| Profile page | Directory-to-profile employee detail flow. |
| Loading states | Skeleton UI for lazy chart loading and AI summarization. |
| Notifications | Header notification center with persisted per-item and bulk read state. |
| Splash screen | 900ms first-session intro overlay using sessionStorage. |
| Animations | Subtle CSS micro motion with reduced-motion support. |

## Demo Script

1. Open the deployed app and show the short first-session splash screen.
2. Open Attendance, switch between Daily and Monthly, and show the lazy-loaded chart.
3. Open Leave Management, submit an invalid request to show validation, then submit a valid pending request.
4. Open the notification bell and show the new pending leave item, then mark one item read or mark all read.
5. Return to Leave Management and approve or reject a pending request.
6. Open Directory, search for an employee, then click View Profile and return.
7. Open Company Calendar, move between months, and select a day with leave or attendance events.
8. Open Announcements and show the disabled AI state without a key, or run a summary with `VITE_GROQ_API_KEY` set.
9. Toggle dark mode and resize to mobile to show the drawer and responsive layout.

## Deployment

Deploy on Vercel as a Vite app and set `VITE_GROQ_API_KEY` in Project Settings if AI summaries should work in production.
