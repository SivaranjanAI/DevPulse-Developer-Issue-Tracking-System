# DevPulse

DevPulse is a full-stack issue tracker for software teams. It provides a dashboard backed by MongoDB, an issue list with search and combined filters, and create, edit, and delete workflows.

## Problem statement

Bug reports and development tasks are easy to lose across chats and spreadsheets. DevPulse keeps issue details, ownership, priority, and status in one persistent workspace so a team can see what needs attention and what has been resolved.

## Features

- Live dashboard totals, priority and status charts, and recently created issues.
- Issue creation, editing, viewing, and deletion backed by MongoDB.
- Title search and status/priority filters that can be combined and cleared.
- Required field, type, length, and enum validation in the UI and API.
- Responsive navigation, accessible labels, loading/error states, success notifications, and delete confirmation.
- Health endpoint reports API and current MongoDB connection state.
- Configurable CORS origins, centralized API errors, and ignored local environment files.

## Technology

- **Frontend:** React 18, Vite, JavaScript, Axios, CSS, Lucide React, Recharts.
- **Backend:** Node.js, Express 4, REST API, Mongoose 9, dotenv.
- **Database:** MongoDB Atlas (or another MongoDB deployment).

## Architecture

The client uses a small Axios service (`client/src/services/api.js`) to call the Express API. Express routes delegate to issue controllers, which validate inputs and query the Mongoose `Issue` model. Dashboard counts and charts are calculated from MongoDB aggregation results. Eight fictional sample issues are currently stored in the configured database to demonstrate the dashboard; they are normal persistent records and can be edited or deleted from the app. No statistics are hard-coded, and no sample-data seeding script is included. The server connects to MongoDB before it starts listening.

## Project structure

```text
client/
  index.html
  src/
    App.jsx
    index.css
    main.jsx
    services/api.js
  vite.config.js
server/
  app.js
  config/db.js
  controllers/issueController.js
  middleware/
    asyncHandler.js
    errorMiddleware.js
    validateObjectId.js
  models/Issue.js
  routes/issueRoutes.js
  server.js
  .env.example
```

## Requirements and installation

- Node.js 20.19 or newer and npm.
- A MongoDB Atlas cluster (or a reachable MongoDB instance) and a database user with access to the target database.

Install dependencies in separate terminals:

```bash
cd server
npm install
```

```bash
cd client
npm install
```

## Environment configuration

Create `server/.env` based on `server/.env.example`, then add your own private MongoDB URI:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/devpulse?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
```

`CLIENT_ORIGIN` is optional and accepts a comma-separated allowlist. Outside production, the API also allows Vite development and preview origins on localhost/127.0.0.1; production only uses explicitly configured origins. Keep the actual URI in `server/.env`; `.env` files are ignored by Git. Never paste credentials into source code, README files, or public issue reports. URL-encode special characters in the database username/password as required by MongoDB.

## Run locally

Start the API after configuring MongoDB:

```bash
cd server
npm run dev
```

The API listens on `http://localhost:5000` by default and waits for a successful MongoDB connection before accepting requests. In a second terminal:

```bash
cd client
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the local Express server. For a separately hosted API, set `VITE_API_URL` to its `/api` base URL before building the client.

## REST API

All responses use `{ "success": boolean, "data": ... }` for successful data responses and `{ "success": false, "message": "..." }` for errors.

| Method | Path | Purpose | Success |
|---|---|---|---|
| `GET` | `/api/health` | API and MongoDB connectivity status | `200` |
| `GET` | `/api/issues` | List newest issues first; optional `q`, `status`, and `priority` query filters | `200` |
| `GET` | `/api/issues/:id` | Get one issue | `200`, `404`; invalid ID `400` |
| `POST` | `/api/issues` | Create an issue; requires `title` and `description` | `201`; invalid input `400` |
| `PUT` | `/api/issues/:id` | Update supplied issue fields | `200`, `404`; invalid ID/input `400` |
| `DELETE` | `/api/issues/:id` | Delete an issue | `200`, `404`; invalid ID `400` |
| `GET` | `/api/issues/stats` | Live issue counts, status/priority distributions, and five most recent issues | `200` |

Issue fields: `title` (3–160 characters), `description` (5–5000 characters), `priority` (`Low`, `Medium`, `High`, `Critical`; default `Medium`), `status` (`Open`, `In Progress`, `Resolved`; default `Open`), and optional `assignedTo` (up to 100 characters). Mongoose maintains `createdAt` and `updatedAt`.

Example create request:

```json
{
  "title": "Export fails for large reports",
  "description": "Exporting a report with more than 500 rows returns an error.",
  "priority": "High",
  "status": "Open",
  "assignedTo": "Alex Smith"
}
```

## Build and verification

Create a production frontend bundle:

```bash
cd client
npm run build
```

To verify database persistence, run both applications with a reachable MongoDB connection and exercise create, list, get-by-ID, update, delete, invalid IDs, combined search/filters, dashboard statistics, and a browser refresh. The dashboard reads real issue records from MongoDB and does not fabricate statistics when the database is unavailable.

**Verification record (this implementation):**

- `client/npm run build`: succeeded with Vite 6.4.6. Vite reports the current JavaScript bundle is larger than its 500 kB advisory threshold; this is a build warning, not a failed build.
- `npm audit` in both packages: 0 vulnerabilities after updating dependencies.
- Connected to the configured MongoDB Atlas cluster; `/api/health` reported `database: connected`.
- Against that database, verified create/list/search with combined status and priority filters/get-by-ID/update/stats/invalid-ID/delete/missing-record. The temporary verification issue was deleted.
- In the browser, verified dashboard load and live counts, issue creation/editing, combined filters and clear-filters, confirmation-based deletion, and that the issue count returned to zero before the sample records were added.
- Added eight fictional, realistic sample issues to MongoDB; verified the dashboard now displays 8 total, 3 open, 3 in progress, and 2 resolved issues.

## Screenshots

### Dashboard

<img src="./dashboard.png" alt="DevPulse dashboard" width="800">

### Issues

<img src="./issues.png" alt="DevPulse issues page" width="800">

### Create Issue

<img src="./issue_creation.png" alt="DevPulse issue creation modal" width="800">

### Code0 AI Development Experience

Code0 was used as an AI-powered development assistant throughout the development of DevPulse. It helped streamline the development process by providing code suggestions, improving application architecture, assisting with React component development, generating backend API implementations, and identifying potential bugs.

I used Code0 to accelerate repetitive development tasks, explore better implementation approaches, and improve code quality. The suggestions provided by the AI were reviewed, modified where necessary, and independently verified to ensure correctness and compatibility with the application.

Rather than relying entirely on AI-generated code, I actively worked on understanding the implementation, configuring MongoDB, integrating the frontend with backend APIs, testing application workflows, and debugging issues.

Overall, Code0 helped improve development efficiency while providing practical experience in using AI tools responsibly as part of a full-stack software development workflow.

1. MongoDB Schema and REST API Development
- AI assistance: Used Code0 to assist in creating the Mongoose issue schema and Express CRUD API endpoints.
- My contribution: Configured the MongoDB connection, reviewed API logic and verified database operations.
- Outcome: Implemented persistent issue management functionality.


2. React UI and Component Development
- AI assistance: Used Code0 to develop reusable React components, dashboard cards, issue tables, modal forms and navigation elements.
- My contribution: Reviewed the generated components, refined the UI and checked their responsiveness and functionality.
- Outcome: Developed a consistent and user-friendly dashboard.


3. Frontend and Backend Integration
- AI assistance: Used Code0 to assist with Axios configuration, API service functions and connecting React components with Express endpoints.
- My contribution: Verified API requests, responses and database persistence through actual application workflows.
- Outcome: Established communication between the frontend, backend and MongoDB.


4. Debugging, Validation and Code Improvement
- AI assistance: Used Code0 to identify potential bugs, improve error handling, validate user inputs and suggest code refactoring.
- My contribution: Tested valid and invalid inputs, reproduced errors and verified the effectiveness of corrections.
- Outcome: Improved application reliability and code quality.
