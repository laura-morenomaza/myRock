# myRock Backend

Express API backed by MySQL. The default base URL is `http://localhost:9000`.

## Local setup

Prepare the database using the schema, constraints and sample data in [`../data/`](../data/). Create `backend/.env` with the following settings.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_HOST` | `127.0.0.1` | MySQL hostname |
| `DB_USER` | `root` | MySQL user |
| `DB_PASS` | Empty | MySQL password |
| `DB_DATABASE` | `myrock` | Database name |
| `WEB_PORT` | `9000` | HTTP port |
| `SESSION_SECRET` | Generated at startup | Session signing secret |

From `backend/`, install dependencies and start the server.

```bash
npm ci
npm start
```

`GET /` returns a backend health message. Passport loads the signed-in user and their role from MySQL on each authenticated request.

## Set up the first administrator

Sign up from the website with the account you want to use. Public signup creates a climber account and hashes its password. Connect to the MySQL database configured in `backend/.env`, then run this query with the registered email address.

```sql
UPDATE `User`
SET user_role = 'administrator'
WHERE email = 'account@example.com'
  AND user_role = 'climber'
  AND password_hash IS NOT NULL
  AND password_hash <> '';
```

Once MySQL reports one affected row, sign in through the normal Login page and open **Admin** in the navigation.

## Code organization

| Path | Responsibility |
| --- | --- |
| `server.js` | Server startup, middleware and API registration |
| `<feature>/*.controller.js` | HTTP endpoints, request handling and responses |
| `<feature>/*.service.js` | Business validation and operations combining repository calls |
| `<feature>/*.repository.js` | SQL queries and database results |
| `utils/db.include.js` | Shared MySQL connection pool |

## ClimbingArea

Handled by [`climbing-areas/climbing-areas.controller.js`](climbing-areas/climbing-areas.controller.js).

Reads are public. Creating, editing and deleting require an administrator.

| Method | Path | Operation |
| --- | --- | --- |
| GET | `/api/climbing-areas/list` | List areas; optional `search` and `type` (`indoor` or `outdoor`) query parameters |
| GET | `/api/climbing-areas/map` | List areas with coordinates |
| GET | `/api/climbing-areas/show/:areaId` | Get one area |
| POST | `/api/climbing-areas/create` | Create an area |
| POST | `/api/climbing-areas/update/:areaId` | Update an area; ID `0` creates one |
| DELETE | `/api/climbing-areas/delete/:areaId` | Delete an area |

Create and update bodies use `area_name`, `area_type`, `address`, `city`, `country`, `latitude` and `longitude`. Coordinates must be supplied together or both left empty.

An area with routes or equipment returns `409` on deletion. Equipment must be reassigned before changing an indoor gym to an outdoor area.

## Route

Handled by [`routes/routes.controller.js`](routes/routes.controller.js).

Reads are public. Creating, editing and deleting require an administrator.

| Method | Path | Operation |
| --- | --- | --- |
| GET | `/api/routes/list` | List routes with their area names |
| GET | `/api/routes/show/:routeId` | Get one route |
| POST | `/api/routes/create` | Create a route |
| POST | `/api/routes/update/:routeId` | Update a route |
| DELETE | `/api/routes/delete/:routeId` | Delete a route |

Create and update bodies require `area_id`, `route_name`, `route_type`, `difficulty_level`, `wall_profile` and `route_status`.

- `route_type` accepts `boulder`, `route` or `multi_pitch`.
- `wall_profile` accepts `slab`, `vertical` or `overhang`.
- `route_status` accepts `active`, `closed` or `retired`.

A route with climbing attempts returns `409` on deletion. Set its status to `retired` to preserve its history.

## ClimbingAttempt — logbook

Handled by [`logbook/logbook.controller.js`](logbook/logbook.controller.js).

| Method | Path | Operation |
| --- | --- | --- |
| GET | `/api/logbook/me` | List attempts belonging to the current account or guest session |
| GET | `/api/logbook/show/:attemptId` | Get one attempt |
| POST | `/api/logbook/add` | Create an attempt |
| POST | `/api/logbook/update/:attemptId` | Update an attempt |
| DELETE | `/api/logbook/del/:attemptId` | Delete an attempt |
| GET | `/api/logbook/routes` | List routes for the logbook form |
| GET | `/api/logbook/areas` | List areas for the logbook form |

Create and update bodies require `route_id`, `attempt_datetime` and `result` (`completed` or `failed`). Optional fields are `duration_seconds`, `perceived_difficulty` (1 to 5) and `notes`. Omitted optional fields retain their saved values during an update. Attempt access is scoped to the current account or guest session, including for administrators.

## Equipment

Handled by [`equipment/equipment.controller.js`](equipment/equipment.controller.js).

| Method | Path | Access | Operation |
| --- | --- | --- | --- |
| GET | `/api/equipment/list` | Public inventory | Filter by `area_id`, `condition` or `available`. Filtering by `user_id` requires the owner or an admin. |
| GET | `/api/equipment/show/:equipmentId` | Public inventory | Get one item. Borrower identity is shown to the borrower or an admin. |
| GET | `/api/equipment/gyms` | Public | List indoor gyms for equipment assignment |
| GET | `/api/equipment/borrowers` | Admin | List users available as borrowers |
| GET | `/api/equipment/loans/me` | Signed-in account | List the signed-in user's loans |
| GET | `/api/equipment/loans/:userId` | Owner or admin | List items currently borrowed by a user |
| POST | `/api/equipment/create` | Admin | Create an item |
| POST | `/api/equipment/update/:equipmentId` | Admin | Update an item; ID `0` creates one |
| POST | `/api/equipment/borrow/:equipmentId` | Signed-in account | Borrow an item under the current account |
| POST | `/api/equipment/return/:equipmentId` | Signed-in account | Return an item borrowed by the current account |
| POST | `/api/equipment/maintenance/:equipmentId` | Admin | Mark an unborrowed item for maintenance |
| POST | `/api/equipment/reactivate/:equipmentId` | Admin | Reactivate an unborrowed item after maintenance |
| DELETE | `/api/equipment/delete/:equipmentId` | Admin | Delete an item |

Create and update bodies require `area_id`, `equipment_type`, `equipment_weight`, `equipment_size` and `equipment_condition`. Optional fields are `user_id` and `equipment_availability` (JSON boolean).

`equipment_condition` accepts `new`, `good` or `needs_maintenance`. The `available` query parameter accepts `true`, `false`, `1` or `0`. Equipment belongs to an indoor gym; borrowed items and items in maintenance are unavailable. Borrowing and returning update the current borrower on `Equipment`.

## User

Handled by [`users/users.controller.js`](users/users.controller.js). These endpoints require an administrator.

| Method | Path | Operation |
| --- | --- | --- |
| GET | `/api/users/list` | List account profiles and roles |
| POST | `/api/users/update/:userId` | Update a climber's `firstName`, `lastName` and `climbingLevel` |
| DELETE | `/api/users/delete/:userId` | Delete a climber with no linked attempts or equipment loans |

Users register and sign in through `POST /auth/signup` and `POST /auth/login`. Account listings exclude password hashes. Admin profile edits accept the three fields listed above.
