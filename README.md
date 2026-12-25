# Job Application Tracker

Students applying to many internships lose track of statuses and deadlines. This MERN app keeps them in one place.

## Features
- Add, edit and delete applications
- Update status from the list, filter by status (with counts), search by company or role
- Dashboard summary for application stages and deadlines due within seven days
- Server-side sorting, search, status filtering and pagination
- Export the matching application list as a spreadsheet-safe CSV
- Client and server validation with readable error messages

## Tech stack
MongoDB (Mongoose), Express 5, React 19 (Vite), Node.js

## Architecture
React UI → `/api` (Vite proxy) → Express routes → Mongoose model → MongoDB

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/applications?status=&q=&page=&limit=&sort= | Paginated list, filter, search, sort and summary |
| GET | /api/applications/export.csv?status=&q= | Export matching applications as CSV |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Setup
Requires Node 20.19+ and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env   # set MONGO_URI
    npm run dev

In a second terminal:

    cd client && npm install && npm run dev

Open http://localhost:5173. Run server tests with `cd server && npm test`.

## Known limitations
- No user accounts: everyone using the app shares one list
- Automated tests cover the model and query/export helpers, not live API routes

## Screenshots
_Add screenshots here._

## AI development experience (Code0)
_Add 3–5 tasks: what I asked, how it helped, what I verified, the outcome._
