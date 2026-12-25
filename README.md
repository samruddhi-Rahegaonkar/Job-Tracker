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
<img width="1280" height="721" alt="Screenshot 2026-12-25 at 1 21 40 PM" src="https://github.com/user-attachments/assets/1874c8e3-140c-4fe1-903d-f1f82646ab6a" />
<img width="1280" height="721" alt="Screenshot 2026-12-25 at 1 21 47 PM" src="https://github.com/user-attachments/assets/ade50916-1259-4fcc-82fb-4228055b2a70" />
<img width="1280" height="721" alt="Screenshot 2026-12-25 at 1 21 55 PM" src="https://github.com/user-attachments/assets/19adae20-a40f-4d1d-8ee1-d0e249603cd6" />


## AI development experience (Code0)

### 1. Enhance the job tracker
- **What I asked:** Improve the tracker with a dashboard, sorting, CSV export, UI polish, and backend improvements.
- **How AI helped:** Added dashboard metrics, server-side filtering and pagination, sorting, CSV export, and a responsive, more accessible interface.
- **What I verified:** Ran all six server tests and built the frontend for production.
- **Outcome:** The app now supports the requested enhancements while retaining its shared-list model.

### 2. Make CSV export and list queries reliable
- **What I asked:** Include export and backend query improvements as part of the enhancement.
- **How AI helped:** Added bounded pagination, safe search handling, filtered exports, and CSV escaping with spreadsheet-formula neutralization.
- **What I verified:** Added and ran tests for query parsing, search escaping, and CSV output.
- **Outcome:** Users can export matching applications across pages, and malformed query values are handled with safe defaults.

### 3. Run the application
- **What I asked:** Start the job tracker locally.
- **How AI helped:** Started the Vite frontend and checked the API connection.
- **What I verified:** Confirmed the frontend responds with HTTP 200. The API could not connect because MongoDB Atlas did not allow this machine's IP.
- **Outcome:** The frontend was available at `http://127.0.0.1:5173/`; API features require allowing the current IP in Atlas Network Access and restarting the server.

### 4. Document the app
- **What I asked:** Add a flowchart and explain every feature in the README.
- **How AI helped:** Documented the application workflow, request architecture, features, API parameters, and local setup.
- **What I verified:** Checked the setup instructions against the Vite proxy and server configuration, including the required API port.
- **Outcome:** The README now explains the app's behavior and how to run it locally.
