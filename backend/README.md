# myRock Backend

Node.js and Express backend for myRock, a climbing logbook application. This directory contains the HTTP server, request handlers, and database access code.

## Directory structure

```text
backend/
├── controllers/
│   ├── auth.route.js                 # Authentication placeholder
│   ├── climbing-areas.route.js       # Climbing areas endpoints
│   └── routes.route.js               # Routes endpoints
├── static/
│   └── ping.txt
├── utils/
│   ├── db.include.js                 # Shared MySQL connection pool
│   ├── logic/
│   │   └── myrock.logic.js           # Work in progress
│   ├── repository/
│   │   ├── climbing-areas.repository.js  # Climbing areas SQL queries
│   │   ├── routes.repository.js     # Routes SQL queries
│   │   └── users.repository.js      # User repository placeholder
│   └── users.auth.js                 # Authentication placeholder
└── server.js                        # Express entry point
```

`server.js` mounts Climbing Areas at `/api/climbing-areas`, Routes at `/api/routes`
and `ping.txt` at `/static/ping.txt`.

## Files and responsibilities

| Path | Purpose |
| --- | --- |
| `server.js` | Loads environment variables, creates the Express application, configures request parsing, sessions and CORS, registers routes, and starts the HTTP server. |
| `controllers/` | Intended location for Express routers. Controllers receive HTTP requests, call repository functions, and send responses. |
| `utils/db.include.js` | Creates a MySQL connection pool using `mysql2/promise` and environment variables. A pool lets requests reuse database connections. |
| `utils/myrock.repository.js` | Intended database access layer. Repository functions execute SQL and return results to controllers. It currently contains car-related example code that needs adapting to myRock. |
| `static/` | Public files served at `/static`. Currently contains `ping.txt` and `myrockapi.route.js`. The route file should be moved to `controllers/` before being registered as an API router. |
| `.gitignore` | Excludes `node_modules/`, `dist/`, and `.vscode` from version control. |
| `package.json` | Declares backend dependencies and npm commands. The current `main` field still points to `index.js`; the actual entry point is `server.js`. |
| `package-lock.json` | Records the exact dependency tree. Commit this file so collaborators can install the same versions. |
| `node_modules/` | Contains downloaded packages. Install these with npm rather than editing or committing this directory. |

## Request flow

```text
Frontend → Express route/controller → Repository → MySQL
Frontend ← HTTP response           ← Results    ← MySQL
```

The Routes views use `GET /api/climbing-areas/list` for area choices and call the
following endpoints under `/api/routes`.

| Method and path | Result |
| --- | --- |
| `GET /list` | Lists routes with their area names. |
| `GET /show/:routeId` | Returns one route with its area name. |
| `POST /create` | Creates a route and returns its ID. |
| `POST /update/:routeId` | Updates the six editable route fields. |
| `DELETE /delete/:routeId` | Deletes the route or returns `409` if it has linked climbing attempts. |

The Routes frontend defaults to `http://127.0.0.1:9000/api`. Set
`VUE_APP_API_URL` for the frontend build to change that API base URL.

## Local setup

Install Node.js and npm, and have a MySQL database available. Database creation, constraints, and sample data scripts are located in the project's `../data/` directory.

From this directory, install the locked dependencies:

```bash
npm ci
```

The code reads the following environment variables:

| Variable | Purpose |
| --- | --- |
| `WEB_PORT` | Port used by the HTTP server. The local Vue frontend expects `9000`. |
| `DB_HOST` | MySQL server hostname. |
| `DB_USER` | MySQL username. |
| `DB_PASS` | MySQL password. |
| `DB_DATABASE` | Name of the myRock database. |
| `SESSION_SECRET` | Optional session signing secret. The server generates one for the current process when this is unset. |

`server.js` loads these through `dotenv` from the local `backend/.env` file,
which Git ignores.

From the `backend/` directory, start the server.

```bash
node server.js
```

There is currently no `npm start` script. The `npm test` command is a placeholder and does not run a test suite.
