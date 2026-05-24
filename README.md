# ticktock — Timesheet Management App

A simplified SaaS-style Timesheet Management application built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and **NextAuth.js v5**.

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Copy environment variables (already included for local dev)
# .env.local is pre-configured with a dev AUTH_SECRET

# Run the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Demo Credentials

| Email               | Password    | Role     |
|---------------------|-------------|----------|
| john@example.com    | password123 | Employee |
| jane@example.com    | password123 | Manager  |

---

## Running Tests

```bash
npm test
```

Tests cover:
- **Utility functions** (`lib/utils.ts`) — date formatting, status helpers, `cn`
- **StatusBadge component** — renders correct label and Tailwind classes per status
- **Mock data integrity** — validates shape, required fields, and valid enums

---

## Project Structure

```
ticktock/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth route handler
│   │   └── timesheets/
│   │       ├── route.ts          # GET /api/timesheets (paginated, filtered)
│   │       └── [id]/entries/
│   │           └── route.ts      # GET/POST/PUT/DELETE entries
│   ├── dashboard/
│   │   ├── layout.tsx            # Auth-guarded layout with Navbar
│   │   ├── page.tsx              # Timesheets list
│   │   └── [id]/page.tsx         # Single timesheet detail
│   ├── login/page.tsx            # Login page
│   ├── layout.tsx                # Root layout with SessionProvider
│   └── page.tsx                  # Redirect to /dashboard or /login
├── components/
│   ├── providers/
│   │   └── SessionProvider.tsx   # NextAuth client wrapper
│   ├── timesheets/
│   │   ├── TimesheetTable.tsx    # Dashboard table with filters + pagination
│   │   ├── TimesheetDetail.tsx   # Weekly view with daily entry groups
│   │   ├── TimesheetEntryRow.tsx # Single entry with edit/delete menu
│   │   └── AddEntryModal.tsx     # Add/edit modal with form validation
│   └── ui/
│       ├── Navbar.tsx            # Top navigation with user dropdown
│       ├── StatusBadge.tsx       # Colored status pill
│       ├── Pagination.tsx        # Page controls with ellipsis
│       └── LoadingSpinner.tsx    # SVG spinner
├── hooks/
│   ├── useTimesheets.ts          # Hook for paginated timesheet list
│   └── useTimesheetEntries.ts    # Hook for entries CRUD
├── lib/
│   ├── auth.ts                   # NextAuth config (Credentials provider)
│   ├── mock-data.ts              # In-memory mock users, timesheets, entries
│   └── utils.ts                  # Date formatting, status helpers, cn()
├── types/
│   └── index.ts                  # Shared TypeScript interfaces
└── __tests__/
    ├── utils.test.ts
    ├── StatusBadge.test.tsx
    └── mock-data.test.ts
```

---

## Architecture & Assumptions

### Authentication
- Uses **NextAuth.js v5** with a `Credentials` provider.
- On login, user credentials are matched against `MOCK_USERS` in `lib/mock-data.ts`.
- Session is stored as a JWT; the user's `id` and `role` are propagated into the session.
- Protected pages (`/dashboard/**`) redirect to `/login` server-side via the auth helper.

### API Layer
All data fetching goes through **internal Next.js API routes** — components never call mock data directly. This mirrors a real-world integration pattern where the frontend talks to its own BFF (backend-for-frontend).

| Route | Method | Description |
|-------|--------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handler |
| `/api/timesheets` | GET | Paginated + filtered timesheet list |
| `/api/timesheets/[id]/entries` | GET | All entries for a timesheet |
| `/api/timesheets/[id]/entries` | POST | Add a new entry |
| `/api/timesheets/[id]/entries` | PUT | Update an existing entry |
| `/api/timesheets/[id]/entries` | DELETE | Delete an entry |

### State Management
- Local component state via `useState` for UI (modals, filters, pagination).
- Custom hooks (`useTimesheets`, `useTimesheetEntries`) encapsulate data fetching, loading, and error states.
- No global state library — the app is simple enough that prop drilling + hooks suffice.

### Mock Data Persistence
Added/edited entries are stored in a **module-level in-memory object** (`runtimeEntries`) in the API route. This persists for the lifetime of the dev server process. In production, you'd replace this with a database.

### Design
Faithful to the provided Figma/screenshots: Inter font, `#4361EE` brand blue, light gray backgrounds, clean table layout, orange progress bar on the weekly view.
