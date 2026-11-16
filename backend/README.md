# myRock Backend

Node.js and Express backend for myRock, a climbing logbook application. This directory contains the HTTP server, request handlers, and database access code.

## Directory structure

```text
backend/
├── controllers/
│   ├── auth.route.js                 # Authentication placeholder
│   ├── climbing-areas.route.js       # Climbing areas endpoints
│   └── routes.route.js               # Routes API placeholder
├── static/
│   └── ping.txt
├── utils/
│   ├── db.include.js                 # Shared MySQL connection pool
│   ├── logic/
│   │   └── myrock.logic.js           # Work in progress
│   ├── repository/
│   │   ├── climbing-areas.repository.js  # Climbing areas SQL queries
│   │   ├── routes.repository.js     # Course example awaiting adaptation
│   │   └── users.repository.js      # User repository placeholder
│   └── users.auth.js                 # Authentication placeholder
└── server.js                        # Express entry point
```

`server.js` mounts the Climbing Areas router at `/myrockapi` and serves
`ping.txt` at `/static/ping.txt`. Mount the Routes and authentication routers
once they export working Express routers.

## Request flow

```text
Frontend → Express route/controller → Repository → MySQL
Frontend ← HTTP response           ← Results    ← MySQL
```

The Vue views call `/myrockapi/list` to load Climbing Areas. The controller asks
the repository for the records and sends them back as JSON.

## Local setup

Install Node.js and npm, and have a MySQL database available. Database creation, constraints, and sample data scripts are located in the project's `../data/` directory.

From this directory, install the locked dependencies:

```bash
npm ci
```

The code reads the following environment variables:

| Variable | Purpose |
| --- | --- |
| `WEB_PORT` | Port used by the HTTP server. The Climbing Areas views expect `9000`. |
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
