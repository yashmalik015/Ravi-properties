# Ravi Properties — Full-Stack Real Estate Marketplace

A complete, production-ready real estate marketplace built for **Ravi Properties** using **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + MongoDB (Mongoose)** on the backend, with **Cloudinary** media storage integration and role-based dashboards.

## Features

- **Public Marketplace**: Editorial homepage backed by live MongoDB data, dedicated **Buy** and **Rent** marketplaces with multi-filter search, URL-synced query parameters, grid/list/map views, sorting, pagination, and dynamic property detail pages with lightbox gallery, video support, similar properties, wishlist, WhatsApp inquiry, click-to-call, and site visit scheduling.
- **Authentication & RBAC**: JWT authentication (HTTP-only cookie + Bearer token support), bcrypt password hashing, role-based access control (`buyer`, `tenant`, `owner`, `agent`, `admin`), registration, login, logout, forgot/reset password, profile management, and password change.
- **User Dashboard** (`/dashboard`): Overview, saved wishlist, sent inquiries with live status tracking, site visit requests (reschedule/cancel), notifications, and profile editor.
- **Owner / Agent Dashboard** (`/owner`): Full listing management (Draft → Pending → Published workflow), multi-image & video uploads, rejection feedback, received leads/inquiries CRM with status updates & notes, site visit management, and performance metrics.
- **Admin CMS & Dashboard** (`/admin`): Live database-driven KPIs and Recharts analytics, property moderation (approve/reject/verify/feature/sold/rented/archive/bulk actions), user & role management, lead assignment, site visit scheduling, dynamic Website CMS (hero, contact details, about content, social links, SEO, testimonials, popular locations, PG toggle), and audit activity logs.
- **SEO & Performance**: Dynamic page titles/meta tags, SEO-friendly slugs, `/robots.txt`, dynamic `/sitemap.xml`, loading skeletons, error boundaries, and MongoDB indexes.

## Project Structure

```
ravi-properties/
├── client/                  # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── components/      # Reusable UI, Navbar, Footer, PropertyCard, MapView, Modal
│       ├── contexts/        # Auth, Settings, Toast contexts
│       ├── layouts/         # Main, Dashboard, Admin layouts
│       ├── pages/           # Public, Auth, User, Owner, Admin pages
│       ├── services/        # Axios API client
│       └── utils/           # Formatting & constants
├── server/                  # Node.js + Express + MongoDB REST API
│   ├── config/              # Env, DB, Cloudinary
│   ├── controllers/         # Business logic per resource
│   ├── middleware/          # Auth, RBAC, upload, rate limiter, errors
│   ├── models/              # 11 Mongoose schemas with indexes
│   ├── routes/              # REST API routes
│   ├── seed/                # Idempotent demo data seed script
│   └── utils/               # Responses, slugify, tokens, mailer, audit
├── .env.example
└── package.json
```

## Setup Instructions

### 1. Prerequisites
- Node.js 18+ (tested with Node v24.11.1)
- MongoDB 6+ (local `mongod` or MongoDB Atlas connection string)
- Optional: Cloudinary account for cloud media storage (falls back to local `server/uploads/` when omitted in development)
- Optional: SMTP credentials for email notifications

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `.env.example` to `server/.env` and update values:
```bash
cp .env.example server/.env
```
Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Seed Demo Data
Set an admin password in `server/.env` (or pass via environment variable) and run:
```bash
SEED_ADMIN_PASSWORD="YourStrongDevPassword!" npm run seed
```
If `SEED_ADMIN_PASSWORD` is omitted in development, the seed script generates and prints a temporary password. Production seeding requires `SEED_ADMIN_PASSWORD`.

### 5. Run Development Servers
In two terminals:
```bash
npm run dev:server   # Starts API at http://localhost:5000
npm run dev:client   # Starts React app at http://localhost:5173
```

### 6. Production Build
```bash
npm run build:client
```
Serve `client/dist` via your preferred static host/reverse proxy (Nginx, Vercel, Netlify, Render) and run the Express API with `NODE_ENV=production npm run start:server`.

## Security Checklist
- Passwords hashed with `bcryptjs` (salt rounds: 12)
- JWT access & refresh tokens signed with environment secrets
- Strict backend RBAC on every protected route (never rely solely on frontend redirects)
- Rate limiting on API, auth, and inquiry endpoints
- Helmet HTTP headers, strict CORS allowlist, NoSQL query key sanitization
- Admin audit logging for sensitive actions
- Zero hardcoded production credentials
# Ravi-properties
