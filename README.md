# NexaHome Admin Panel

A modern, full-featured administrative dashboard for managing the **NexaHome** home-services marketplace—covering users, service providers, partners, categories, parent categories, job activity, advertisements, revenue analytics, and platform moderation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | [Next.js 16.2.4](https://nextjs.org/) (App Router, Turbopack, React Compiler) |
| **UI Library** | [React 19.2.4](https://react.dev/) & [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/postcss`, `tw-animate-css`) |
| **Component Primitives** | [Radix UI](https://www.radix-ui.com/) & [shadcn/ui](https://ui.shadcn.com/) (`lucide-react`, `react-icons`, `vaul`) |
| **Data Fetching & Caching** | [TanStack React Query v5](https://tanstack.com/query/latest) + Devtools |
| **State Management** | [Redux Toolkit](https://redux-toolkit.js.org/) (`react-redux`) & React Context |
| **HTTP Client** | [Axios](https://axios-http.com/) with auth, device, and `FormData` interceptors |
| **Forms & Validation** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) (`@hookform/resolvers`) |
| **Charts & Visualization** | [Recharts](https://recharts.org/) |
| **Date Utilities** | [date-fns](https://date-fns.org/) & `react-day-picker` |

---

## Core Modules & Features

### Authentication (`/auth/*`)
- **Admin Login**, **Forgot Password**, **OTP Verification**, and **Change Password** flows backed by `auth-session.ts` cookie persistence and Zod schema validation.

### Dashboard & Analytics (`/app/*`)
- **Dashboard (`/app/dashboard`)**: Platform summary metrics, revenue analysis (weekly, monthly, yearly), user/expert growth tracking, user insights, and popular categories.
- **Performance Intelligence (`/app/performance-intelligence`)**: Ranked views for Top Jobs, Top Areas, Top Homeowners, and Top Experts with city/ZIP filtering.
- **Performance Analytics (`/app/performance-analytics`)**: Lead performance KPIs and experts-per-category breakdown.
- **Revenue & Monetization (`/app/revenue-monetization`)**: Breakdown of revenue across Ads, Leads, Advertising Category Packages, and Trusted Expert Badges.
- **Category & Location Insights (`/app/category-location`)**: Regional category demand and location metrics.

### Marketplace Operations
- **User Management (`/app/user-management`)**:
  - Tabbed management for **Homeowners**, **Service Providers**, and **Partners**.
  - Filter by account **Status** (`All`, `Active`, `Inactive`), **Profile Completion** (`isProfileCompleted`), and **Category** (for Service Providers).
  - View rich user/provider/partner details, activate/deactivate accounts, assign fixed **1,500 wallet credits** to Service Providers, and delete accounts with confirmation dialogs.
- **Service Provider Verifications (`/app/provider-verifications`)**: Review provider identity/verification submissions and approve or reject applications.
- **Trusted Expert Badges (`/app/verified-experts`)**: Manage verified expert badge statuses.
- **Categories & Parent Categories (`/app/categories`)**:
  - **Categories Tab**: Create, view, edit, and delete service categories with pricing, icons, search phrases, and related categories.
  - **Parent Categories Tab**: Create, edit, and delete parent categories with optional icons and a searchable, paginated multi-select **Child Category Picker** (`GET /admin/categories/unassigned`), including `409` conflict handling and optimistic updates.
- **Category Requests (`/app/category-requests`)**: Review and fulfill or reject user-submitted category requests.
- **Adv. Category Package (`/app/category-package`)**: Manage advertising category packages and assigned experts.
- **Job Activity Monitoring (`/app/job-activity`)**: Monitor **Pending** and **Completed** jobs; inspect invited experts for pending jobs (`GET /admin/jobs/activity/:id`) and applied/selected providers for completed jobs.

### Growth, Content & Support
- **Advertising Management (`/app/advertising-management`)**:
  - Browse Daily, Weekly, Monthly, and Admin ads; inspect/edit ad details.
  - **Create Ad (`/app/advertising-management/create-ad`)**: Supports image (`PNG`, `JPEG`, `WEBP`) and video (`MP4`, `WEBM`, `MOV` up to `40MB`, max `1200×800` resolution, max `5s` duration) uploads, Google Places location targeting, radius, duration, and target platform (`mobile` / `web`).
- **Partner & Referral Management (`/app/referral-management`)** & **Partner Dashboard (`/app/partner-dashboard`)**: Approve/reject partner applications, monitor referral payouts, and manage partner accounts.
- **CSV Upload (`/app/csv-upload`)**: Bulk data import via CSV modal workflow.
- **Reporting (`/app/reporting`)** & **Report Issues (`/app/report-issues`)**: Platform reports and issue resolution tracking.
- **Profile (`/app/profile`)**: Admin profile settings.

---

## Folder Structure

```text
NexaHome-Admin-Panel/
├── public/
│   └── asset/                  # Static brand assets (favicon.png, authLogo.png, badge.png)
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, metadata, fonts, and AppProviders
│   │   ├── globals.css         # Tailwind v4 setup and theme tokens
│   │   ├── favicon.ico         # NexaHome app icon
│   │   ├── auth/               # Public authentication routes
│   │   │   ├── login/
│   │   │   ├── forgot-password/
│   │   │   ├── verify-otp/
│   │   │   └── change-password/
│   │   └── app/                # Protected admin dashboard routes
│   │       ├── _components/    # Shared shell components (navbar, sidebar, modals)
│   │       ├── advertising-management/
│   │       ├── categories/
│   │       ├── category-location/
│   │       ├── category-package/
│   │       ├── category-requests/
│   │       ├── csv-upload/
│   │       ├── dashboard/
│   │       ├── job-activity/
│   │       ├── partner-dashboard/
│   │       ├── performance-analytics/
│   │       ├── performance-intelligence/
│   │       ├── profile/
│   │       ├── provider-verifications/
│   │       ├── referral-management/
│   │       ├── report-issues/
│   │       ├── reporting/
│   │       ├── revenue-monetization/
│   │       ├── user-management/
│   │       └── verified-experts/
│   ├── components/
│   │   ├── global/             # Reusable app-level widgets (Pagination, SearchInput, CustomSelect, FilterContext, GooglePlacesAutocomplete)
│   │   └── ui/                 # Radix/shadcn UI primitives (Button, Dialog, Drawer, Select, Table, Avatar, Checkbox, etc.)
│   ├── features/               # Domain-driven API clients, TypeScript types, and React Query hooks
│   │   ├── advertisements/
│   │   ├── auth/
│   │   ├── categories/
│   │   ├── category-requests/
│   │   ├── category-subscriptions/
│   │   ├── dashboard/
│   │   ├── experts/
│   │   ├── insights/
│   │   ├── invitations/
│   │   ├── jobs-activity/
│   │   ├── parent-categories/
│   │   ├── partners/
│   │   ├── payment/
│   │   ├── provider-verifications/
│   │   ├── report-issues/
│   │   ├── reports/
│   │   ├── revenue-monetization/
│   │   └── users/
│   └── lib/                    # Core utilities and configuration
│       ├── api/error.ts        # Standardized Axios/API error message extraction
│       ├── providers/          # AppProviders & TanStack QueryProvider
│       ├── schemas/            # Zod validation schemas
│       ├── auth-session.ts     # Cookie-based auth token helpers
│       ├── axios.ts            # Configured Axios instance & interceptors
│       ├── date.ts             # Date formatting helpers (MM/dd/yyyy)
│       ├── google-maps.ts      # Google Maps script loader
│       ├── google-places.ts    # Google Places parser
│       └── utils.ts            # Tailwind class-name merge helper (cn)
├── next.config.ts              # Next.js config (React Compiler, Turbopack root, remote images)
├── tsconfig.json               # TypeScript compiler configuration
└── package.json                # Dependencies and npm scripts
```

---

## Architecture & Conventions

- **Feature Modules (`src/features/<domain>/`)**: Each domain isolates its API layer (`*.api.ts`), TypeScript contracts (`*.types.ts`), and React Query hooks (`*.hooks.ts`).
- **Optimistic UI**: Mutations such as parent category CRUD, user deactivation/deletion, and wallet credits update the React Query cache immediately in `onMutate`, roll back on failure, and invalidate affected queries in `onSettled`.
- **HTTP Client (`src/lib/axios.ts`)**:
  - Automatically attaches `Authorization: Bearer <token>` from cookies, `devicemodel`, and a persistent `deviceuniqueid`.
  - Strips `Content-Type` automatically for `FormData` payloads so `multipart/form-data` boundaries are set correctly by the browser.
  - Clears auth session cookies on `401` responses for non-auth endpoints.

---

## Getting Started

### Prerequisites
- **Node.js** `20+`
- **npm** (or compatible package manager)

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server (`next dev --webpack`) |
| `npm run build` | Create an optimized production build (`next build`) |
| `npm run start` | Start the production server (`next start`) |
| `npx tsc --noEmit` | Run TypeScript typechecking across the project |

### API Base URL Configuration

The Axios base URL is configured in [src/lib/axios.ts](src/lib/axios.ts) (`baseURL`). Update it there (or wire an environment variable) when switching between local, staging, and production API environments.
