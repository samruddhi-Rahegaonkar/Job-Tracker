# Job Application Tracker

A full-stack application for organizing job and internship applications. Track opportunities, manage their progress through the hiring process, and keep deadlines and notes in one place.

## Features

### Application Management

- **Create applications:** Record company and role, select a status, and optionally add a deadline and notes. Company and role are required.
- **Edit applications:** Load existing application details into the form and save or cancel changes.
- **Delete applications:** Remove applications after confirming the action.
- **Inline status updates:** Change an application's status directly from its list row.
- **Validation and error handling:** Company and role are limited to 80 characters, while notes are limited to 500 characters. Both frontend and backend validate inputs, and readable API errors are displayed.

### Find and Organize Applications

- **Search:** Search company and role names using case-insensitive server-side search.
- **Status filters:** Filter by All, Applied, Assessment, Interview, Offer, or Rejected. Each filter displays the count across the complete application list.
- **Sorting:** Sort by most recently added, nearest deadline, or company name. Applications without deadlines appear after dated applications when sorting by deadline.
- **Pagination:** Fetch results from the server 10 at a time. Search, filters, and sorting apply across all pages. Changing these options returns to the first page.

### Dashboard and Export

- **Application overview:** View total applications, interview-stage applications, offers, and deadlines due within the next seven days. Dashboard totals represent the complete list rather than only the current page or filter.
- **CSV export:** Download all applications matching the current search and status filter, in the selected sort order. Exports include company, role, status, deadline, notes, and creation date. CSV fields are quoted and formula-like values are neutralized for safer spreadsheet use.
- **Responsive interface:** The layout adapts to narrow screens and includes keyboard focus indicators, accessible control labels, and status messages.

## Application Flow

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

## Request Architecture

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

The Vite proxy forwards `/api` requests to the Express server during local development. Express routes validate requests and query the Mongoose model, which reads and writes application documents in MongoDB.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 6 |
| Backend | Node.js, Express 5 |
| Database | MongoDB |
| ODM | Mongoose |
| Testing | Node.js built-in test runner |

## API Reference

Base path: `/api/applications`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/applications?status=&q=&page=&limit=&sort=` | Return a page of applications and the complete-list dashboard summary |
| `GET` | `/api/applications/export.csv?status=&q=&sort=` | Download all applications matching the search and status filter |
| `POST` | `/api/applications` | Create an application |
| `PUT` | `/api/applications/:id` | Update an application, including inline status changes |
| `DELETE` | `/api/applications/:id` | Delete an application |

### List Query Parameters

| Parameter | Values | Default / Behavior |
|---|---|---|
| `status` | `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected` | Omit for all statuses |
| `q` | Search text | Omit for no search |
| `page` | Positive integer | `1` |
| `limit` | Positive integer | `10`, capped at `100` |
| `sort` | `newest`, `deadline`, `company` | `newest` |

The list response contains `items`, `total`, `page`, `limit`, `pages`, and `summary`. The summary includes total counts per status and the number of deadlines due within seven days.

## Run Locally

### Prerequisites

- Node.js 20.19 or later
- npm
- MongoDB, either locally installed or through MongoDB Atlas

### 1. Clone the Repository

```bash
git clone https://github.com/samruddhi-Rahegaonkar/Job-Tracker.git
cd Job-Tracker
```

### 2. Configure the Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

Replace the MongoDB connection string with your local MongoDB URI or MongoDB Atlas connection string.

For MongoDB Atlas, ensure your current IP address is allowed in the cluster's Network Access settings.

### 3. Start the Backend

```bash
npm run dev
```

The backend runs on:

`http://localhost:5001`

### 4. Start the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

### 5. Open the Application

Visit:

`http://localhost:5173/`

## Testing

The backend uses Node.js's built-in test runner.

Run the server tests:

```bash
cd server
npm test
```

Build the frontend for production:

```bash
cd client
npm run build
```

The automated tests cover the model and query/export helper logic. Live API route integration tests are not currently included.

## Known Limitations

- **No user accounts:** Everyone connected to the same database shares one application list.
- **No authentication:** Individual application data is not separated by user.
- **Limited integration testing:** Automated tests cover the model and query/export helpers, but not live API routes.
- **MongoDB dependency:** Database-backed functionality requires a working MongoDB connection.

## Screenshots

### Application Dashboard

![Dashboard Screenshot](https://github.com/user-attachments/assets/1874c8e3-140c-4fe1-903d-f1f82646ab6a)

### Application Management

![Application Management Screenshot](https://github.com/user-attachments/assets/ade50916-1259-4fcc-82fb-4228055b2a70)

### Search and Filtering

![Search and Filtering Screenshot](https://github.com/user-attachments/assets/19adae20-a40f-4d1d-8ee1-d0e249603cd6)

## AI Development Experience (Code0)

Code0 was used as an AI-assisted development tool during the development, enhancement, and review of Job Tracker.

The following activities describe how AI assistance contributed to the project and how the resulting work was verified.

### 1. Application Enhancements

- **What I asked:** Improve the tracker with a dashboard, sorting, CSV export, UI polish, and backend improvements.
- **How Code0 helped:** Assisted with dashboard metrics, server-side filtering and pagination, sorting, CSV export, and responsive interface improvements.
- **Independent verification:** Ran the server test suite and built the frontend for production.
- **Outcome:** Expanded the tracker with application management and reporting capabilities while retaining its shared-list model.

### 2. Reliable CSV Export and List Queries

- **What I asked:** Review and improve the application listing and export functionality.
- **How Code0 helped:** Assisted with bounded pagination, safe search handling, filtered exports, and CSV escaping with spreadsheet-formula neutralization.
- **Independent verification:** Added and ran tests covering query parsing, search escaping, and CSV output.
- **Outcome:** Users can export matching applications across pages, while invalid query values are handled with safe defaults.

### 3. Local Application Execution and Debugging

- **What I asked:** Start the application locally and check the frontend and backend connectivity.
- **How Code0 helped:** Assisted with running the Vite frontend and checking API connectivity.
- **Independent verification:** Confirmed that the frontend returned HTTP 200. The backend could not connect to MongoDB Atlas because the machine's IP address was not allowed.
- **Outcome:** The frontend was accessible at `http://127.0.0.1:5173/`. Database-backed API functionality requires allowing the current IP in Atlas Network Access and restarting the server.

### 4. Technical Documentation

- **What I asked:** Document the application's features, workflows, architecture, API parameters, and setup instructions.
- **How Code0 helped:** Assisted in preparing the application flowchart, request architecture diagram, feature descriptions, API documentation, and local setup instructions.
- **Independent verification:** Checked the setup instructions against the Vite proxy and server configuration, including the required API port.
- **Outcome:** The README provides an overview of the application architecture, functionality, and local execution process.

### Independent Review and Verification

AI-generated suggestions and code changes were reviewed against the existing implementation. Relevant test results, frontend build output, and application behavior were checked before accepting changes.

Code0 served as a development assistant; implementation decisions and final verification remained my responsibility.

## Future Improvements

- Add authentication and individual user accounts.
- Introduce API route integration tests.
- Add reminders for upcoming application deadlines.
- Improve application analytics and reporting.

## Author

**Samruddhi R. Rahegaonkar**

- GitHub: [samruddhi-Rahegaonkar](https://github.com/samruddhi-Rahegaonkar)

---

*Built to make job and internship application tracking simpler and more organized.*
