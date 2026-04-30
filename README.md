# Resolve — College Complaint & Accountability Platform

## Overview



Resolve is a full-stack web platform where students file and track complaints across campus categories (Hostel, Mess, WiFi, Academics, Transport, Safety, Other). Complaints auto-route to the responsible authority, accumulate upvotes from affected peers, and auto-escalate based on upvote thresholds (10 = trending, 25 = dean level, 50 = grievance committee). Authorities resolve complaints with uploaded evidence; students can dispute resolutions. A public transparency dashboard tracks resolution rates and SLA compliance per authority.

Additional modules:
- **Petition Mode** — proactive proposals from students to administration
- **Security & Incident Module** — theft/safety reports with CCTV footage-review requests and pre-filled FIR drafts
- **CCTV Coverage Map** — clickable SVG floor plan showing camera coverage zones, blind spots, and incident hotspots

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Template Engine | EJS (server-side rendering, plain partials) |
| Primary Database | MongoDB Atlas + Mongoose |
| Audit / Analytics DB | PostgreSQL + Prisma ORM |
| Password Hashing | bcryptjs |
| Auth — Students | JWT (stored in httpOnly cookie) |
| Auth — Authority / Admin | express-session + connect-mongo |
| Real-time | Socket.io |
| File Uploads | Multer + Cloudinary |
| Email Notifications | Nodemailer |
| Testing | Jest |
| Deployment | Render |

---

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd resolve
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Open .env and fill in all values (see Environment Variables section)
   ```

4. **Generate the Prisma client** (needed before first run)
   ```bash
   npm run prisma:generate
   ```

5. **Seed demo data** (optional — adds sample users, tickets, zones)
   ```bash
   npm run seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```
   Visit http://localhost:3000

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default: `3000`) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `SESSION_SECRET` | Long random string for signing sessions |
| `JWT_SECRET` | Long random string for signing JWTs |
| `JWT_EXPIRES_IN` | JWT expiry — e.g. `7d` |
| `CLOUDINARY_CLOUD_NAME` | From your Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | From your Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |
| `EMAIL_HOST` | SMTP host — e.g. `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port — usually `587` |
| `EMAIL_USER` | Sender email address |
| `EMAIL_PASS` | Gmail app password (not your main password) |
| `EMAIL_FROM` | Display name + address — e.g. `Resolve <you@gmail.com>` |
| `DATABASE_URL` | PostgreSQL connection string for Prisma |

---

## CLO Mapping

| Feature | CLO |
|---|---|
| Express server, routing, HTTP module, environment setup | CLO01, CLO02 |
| Middleware stack, body parser, blocking vs non-blocking I/O | CLO03 |
| EJS templates, partials, SSR views | CLO04 |
| Full project integration, minor project report | CLO05 |
| Socket.io, Multer, PostgreSQL, deployment on Render | CLO06 |

---

## How to Run

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start

# Seed demo data
npm run seed
```

---

## How to Test

```bash
# Run all tests
npm test

# Run a single test file
npx jest tests/auth.test.js

# Run with coverage report
npx jest --coverage
```

Test files live in `tests/` and cover:
- `auth.test.js` — registration, login, JWT verification
- `ticket.test.js` — ticket creation, category routing
- `escalation.test.js` — upvote threshold and escalation logic
