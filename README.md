# Climbing Gym Database

## Table of contents

- [Project members](#project-members)
- [Project topic](#project-topic)
- [Repository structure](#repository-structure)
- [Entities and attributes](#entities-and-attributes)
- [Relationships](#relationships)
- [NON-CRUD functions](#non-crud-functions)
- [Basic business rules](#basic-business-rules)
- [Run the web development server](#run-the-web-development-server)
- [Run the database](#run-the-database)
- [Sample JSON data](#sample-json-data)

## Project members

- [Taha Ezzahraoui](https://github.com/tahaezzahraoui)
- [Laura Moreno Maza](https://github.com/laura-morenomaza)
- [Mathis Poggi](https://github.com/matpoggi)

## Project topic

We propose to develop a database inspired by Antrebloc, a **climbing gym located in Villejuif**, near Paris. The application will **record the routes available in each climbing gym and every individual climbing attempt made by a user**.

The project focuses on four entities: `User`, `Gym`, `Route` and `ClimbingAttempt`.

## Repository structure

- [docs/climbing_gym_diagrams.pdf](docs/climbing_gym_diagrams.pdf): both diagrams in one PDF.
- [sql/1_creation.sql](sql/1_creation.sql): DROP and CREATE statements.
- [sql/2_constraints.sql](sql/2_constraints.sql): keys, automatic IDs and basic validation.
- [sql/3_insertion.sql](sql/3_insertion.sql): sample records.
- [sql/4_queries.sql](sql/4_queries.sql): four basic reads and two non-CRUD calculations.
- [data/database.json](data/database.json): the same sample records in JSON.
- [web/](web/): Vue frontend and its development-server scripts.
- `.gitignore`: excluded local files.
- `LICENSE`: MIT license.

## Entities and attributes

| Entity | Primary key | Foreign keys | Five non-key fields |
| --- | --- | --- | --- |
| User | `user_id` | None | `first_name`, `last_name`, `email`, `climbing_level`, `registration_date` |
| Gym | `gym_id` | None | `gym_name`, `street_address`, `city`, `country`, `contact_email` |
| Route | `route_id` | `gym_id` | `route_name`, `route_type`, `difficulty_level`, `wall_profile`, `route_status` |
| ClimbingAttempt | `attempt_id` | `user_id`, `route_id` | `attempt_datetime`, `result`, `duration_seconds`, `perceived_difficulty`, `notes` |

## Relationships

- A gym has zero or many routes; each route belongs to one gym.
- A user has zero or many attempts; each attempt belongs to one user.
- A route has zero or many attempts; each attempt concerns one route.
- Each attempt is a separate record. Repeated attempts on the same route are allowed.

## NON-CRUD functions

The NON-CRUD functions will be:
- Active routes per gym with difficulty and profile
- Full attempt history made by all users
- Count available routes per gym

## Basic business rules

- User email addresses must be unique.
- `route_type`: `boulder` (bloc) or `roped_route` (voie with a rope).
- `wall_profile`: `slab` (dalle), `vertical` or `overhang` (devers).
- `route_status`: `active`, `closed` or `retired`.
- Attempt `result`: `completed` or `failed`.
- `duration_seconds`, `perceived_difficulty` and `notes` are optional.
- Duration must be non-negative when supplied. Perceived difficulty must be between 1 and 5.
- Climbing levels and route grades are text; no grade-format validator is implemented.
- Referenced gyms, users and routes cannot be deleted. Retire routes to preserve attempt history.

## Run the web development server

The website uses Vue 3 and Vue CLI. The `serve` script in `web/package.json` starts the local development server.

### Requirements

- Install Node.js and npm.
- Open the repository in VS Code and use its integrated terminal.
- If Node.js was just installed, restart VS Code so the terminal can find it.

Check that the commands are available in Windows PowerShell:

```powershell
node --version
npm.cmd --version
```

### Install dependencies

From the repository root:

```powershell
cd web
npm.cmd install
```

If your terminal is already inside `web/`, skip `cd web`. Install dependencies after cloning the project or when its dependencies change.

### Start the server

From `web/`:

```powershell
npm.cmd run serve
```

Wait for compilation to finish, then open the **Local** URL printed in the terminal in your browser. Keep the terminal running while using the website. Saving changes to the Vue source files normally refreshes the page automatically.

### Windows PowerShell troubleshooting

If `npm` reports that `npm.ps1` cannot run because script execution is disabled, use `npm.cmd` as shown above. This does not require changing PowerShell's execution policy.

In Command Prompt, Git Bash, macOS or Linux, the equivalent commands are:

```sh
cd web
npm install
npm run serve
```

If npm cannot find `package.json`, check that the terminal is inside `web/`.

## Run the database

Use **MySQL 8.0.16 or later** (not SQLite). From the repository root, connect:

```sh
mysql --default-character-set=utf8mb4 -u YOUR_MYSQL_USER -p
```

Then run these scripts in order, or execute each full script in MySQL Workbench:

```sql
SOURCE sql/1_creation.sql;
SOURCE sql/2_constraints.sql;
SOURCE sql/3_insertion.sql;
SOURCE sql/4_queries.sql;
```

**Warning:** `1_creation.sql` drops the existing tables and deletes their data. Run only on the project/demo database. Run constraints and inserts once per rebuild. Stop if a script reports an error.

## Sample JSON data

`data/database.json` contains the same IDs and records as the SQL inserts: **10 gyms, 12 users, 12 routes and 14 attempts**. Every table has at least 10 records. These are demonstration records, not verified biographies, contact details or gym information.

Dates use `YYYY-MM-DD`; attempt date-times use `YYYY-MM-DD HH:mm:ss`. Use a consistent database-session time zone for TIMESTAMP values.
