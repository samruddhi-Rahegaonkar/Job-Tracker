# Job Application Tracker

A full-stack app for organizing job and internship applications. Track each opportunity, move it through the hiring process, and keep deadlines and notes close at hand.

## Features

### Application management
- **Create applications:** Record the company and role, choose a status, and optionally add a deadline and notes. Company and role are required.
- **Edit applications:** Load an existing application into the form, update its details, and save or cancel the edit.
- **Delete applications:** Remove an application after confirming the action.
- **Inline status updates:** Change an application's status directly from its list row.
- **Validation and errors:** Company and role are limited to 80 characters; notes are limited to 500. The form and API validate input, and readable API errors are shown in the interface.

### Find and organize applications
- **Search:** Search company and role names. Search is case-insensitive and runs on the server.
- **Status filters:** Filter by All, Applied, Assessment, Interview, Offer, or Rejected. Each filter shows the count for that status across the complete application list.
- **Sorting:** Sort by most recently added, nearest deadline, or company name. Applications without deadlines appear after dated applications when sorting by deadline.
- **Pagination:** Results are fetched from the server 10 at a time. Search, status filters, and sorting apply across all pages; changing any of them returns to the first page.

### Dashboard and export
- **Application overview:** See total applications, interview-stage applications, offers, and deadlines due within the next seven days. These totals describe the complete list, not just the current page or filter.
- **CSV export:** Download all applications matching the current search and status filter, in the selected sort order. Export includes company, role, status, deadline, notes, and creation date. CSV fields are quoted and formula-like values are neutralized for safer spreadsheet use.
- **Responsive interface:** The layout adapts to narrow screens and includes keyboard focus indicators, accessible control labels, and status messages.

## Application flow

```mermaid
flowchart TD
    A[Open the tracker] --> B[Load applications and dashboard summary]
    B --> C{Choose an action}

    C -->|Search, filter, sort, or change page| D[Send list query to the API]
    D --> E[Express applies query and pagination]
    E --> F[Read matching records and summary from MongoDB]
    F --> G[Render list, counts, and dashboard]
    G --> C

    C -->|Add, edit, change status, or delete| H[Submit application change]
    H --> I[Express validates and saves the change]
    I --> J[MongoDB persists the application]
    J --> K[Reload the list and dashboard]
    K --> C

    C -->|Export CSV| L[Request matching applications]
    L --> M[Build and download CSV]
    M --> C
```

## Request architecture

```mermaid
flowchart LR
    Browser[React interface] -->|/api requests| Proxy[Vite development proxy]
    Proxy --> Express[Express API]
    Express --> Routes[Application routes]
    Routes --> Model[Mongoose Application model]
    Model --> DB[(MongoDB)]
    DB --> Model
    Model --> Routes
    Routes --> Express
    Express -->|HTTP response| Proxy
    Proxy --> Browser
```

The Vite proxy forwards `/api` requests to the Express server during local development. Express routes validate and query the Mongoose model, which reads and writes application documents in MongoDB.

## Tech stack

- **Frontend:** React 19 and Vite
- **Backend:** Node.js and Express 5
- **Persistence:** MongoDB and Mongoose

## API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/applications?status=&q=&page=&limit=&sort=` | Return a page of applications and the complete-list dashboard summary |
| `GET` | `/api/applications/export.csv?status=&q=&sort=` | Download all applications matching the search and status filter |
| `POST` | `/api/applications` | Create an application |
| `PUT` | `/api/applications/:id` | Update an application, including an inline status change |
| `DELETE` | `/api/applications/:id` | Delete an application |

List query parameters:

| Parameter | Values | Default / behavior |
|---|---|---|
| `status` | `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected` | Omit for all statuses |
| `q` | Search text | Omit for no search |
| `page` | Positive integer | `1` |
| `limit` | Positive integer | `10`, capped at `100` |
| `sort` | `newest`, `deadline`, `company` | `newest` |

The list response contains `items`, `total`, `page`, `limit`, `pages`, and `summary`. The summary includes the total count per status and the number of deadlines due within seven days.

## Run locally

Requires Node.js 20.19 or later and MongoDB, either local or MongoDB Atlas.

1. Install server dependencies and create the environment file:

   ```sh
   cd server
   npm install
   cp .env.example .env
   ```

2. Edit `server/.env`:
   - Set `PORT=5001` to match the Vite API proxy.
   - Set `MONGO_URI` to your local MongoDB connection string or Atlas connection string.
   - For Atlas, ensure your current IP is allowed in the cluster's Network Access settings.

3. Start the API:

   ```sh
   npm run dev
   ```

4. In a second terminal, install frontend dependencies and start Vite:

   ```sh
   cd client
   npm install
   npm run dev
   ```

5. Open <http://localhost:5173/>.

Run server tests with:

```sh
cd server
npm test
```

## Known limitations

- There are no user accounts; everyone connected to the same database shares one application list.
- Automated tests cover the model and query/export helpers, but not live API routes.

## Screenshots

_Add screenshots here._

## AI development experience (Code0)

_Add 3–5 tasks: what I asked, how it helped, what I verified, and the outcome._
