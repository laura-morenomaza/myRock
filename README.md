# myRock

## Table of contents

- [Project members](#project-members)
- [Project topic](#project-topic)
- [Repository structure](#repository-structure)
- [Entities and attributes](#entities-and-attributes)
- [Relationships](#relationships)
- [NON-CRUD functions](#non-crud-functions)
- [Basic business rules](#basic-business-rules)
- [Run the database](#run-the-database)
- [Sample JSON data](#sample-json-data)

## Project members

- [Taha Ezzahraoui](https://github.com/tahaezzahraoui)
- [Laura Moreno Maza](https://github.com/laura-morenomaza)
- [Mathis Poggi](https://github.com/matpoggi)

## Project topic

**myRock** is a climbing logbook for indoor and outdoor climbing. The web-application records climbing areas, their boulders and routes, and every individual attempt made by a user. It also manages the equipment associated with each climbing area.

The project focuses on five entities: `User`, `ClimbingArea`, `Route`, `ClimbingAttempt` and `Equipment`. Each entity has exactly five non-key fields, excluding primary and foreign keys.

## Repository structure

- [data/diagrams.pdf](data/diagrams.pdf): both diagrams in one PDF.
- [data/1_creation.sql](data/1_creation.sql): DROP and CREATE statements.
- [data/2_constraints.sql](data/2_constraints.sql): keys, automatic IDs and basic validation.
- [data/3_insertion.sql](data/3_insertion.sql): sample records.
- [data/4_queries.sql](data/4_queries.sql): active routes, attempt history, available-route counts and equipment inventory.
- [data/database.json](data/database.json): the same sample records in JSON.
- `.gitignore`: excluded local files.
- `LICENSE`: MIT license.

## Entities and attributes

| Entity | Primary key | Foreign keys | Five non-key fields |
| --- | --- | --- | --- |
| User | `user_id` | None | `first_name`, `last_name`, `email`, `climbing_level`, `registration_date` |
| ClimbingArea | `area_id` | None | `area_name`, `area_type`, `address`, `city`, `country` |
| Route | `route_id` | `area_id` | `route_name`, `route_type`, `difficulty_level`, `wall_profile`, `route_status` |
| ClimbingAttempt | `attempt_id` | `user_id`, `route_id` | `attempt_datetime`, `result`, `duration_seconds`, `perceived_difficulty`, `notes` |
| Equipment | `equipment_id` | `area_id`, `user_id` (optional) | `equipment_type`, `equipment_weight`, `equipment_size`, `equipment_availability`, `equipment_condition` |

## Relationships

- A climbing area **contains** zero or many routes; each route **belongs to** one climbing area.
- A climbing area **owns** zero or many equipment items; each equipment item **belongs to** one climbing area.
- A user **makes** zero or many attempts; each attempt **is made by** one user.
- A user **borrows** zero or many equipment items; an equipment item **is borrowed by** zero or one user at a time. `Equipment.user_id` references `User.user_id` and is `NULL` when no user currently borrows it.
- An attempt **concerns** one route; a route **is attempted in** zero or many attempts.
- Each attempt is a separate record. Repeated attempts on the same route are allowed.

## NON-CRUD functions

The NON-CRUD functions will be:
- Active routes per climbing area with difficulty and profile
- Full attempt history made by all users
- Count available routes per climbing area

The equipment inventory is also displayed by a standard READ query joining `Equipment` to `ClimbingArea` and optionally to its current borrower (`User`). A LEFT JOIN keeps unborrowed equipment in the results.

## Basic business rules

- User email addresses must be unique.
- `area_type`: `indoor` or `outdoor`.
- `route_type`: `boulder`, `route` (single-pitch route) or `multi_pitch` (grande voie).
- `wall_profile`: `slab` (dalle), `vertical` or `overhang` (devers).
- `route_status`: `active`, `closed` or `retired`.
- Attempt `result`: `completed` or `failed`.
- `duration_seconds`, `perceived_difficulty` and `notes` are optional.
- Duration must be non-negative when supplied. Perceived difficulty must be between 1 and 5.
- Climbing levels and route grades are text; no grade-format validator is implemented.
- Referenced climbing areas, users and routes cannot be deleted. A climbing area with routes or equipment cannot be deleted. A user with attempts or currently borrowed equipment cannot be deleted. Return or reassign borrowed equipment before deleting its borrower; existing attempts still restrict deletion. Retire routes to preserve attempt history.
- `equipment_weight` is stored in kilograms and must be positive.
- `equipment_size` is text: for example `EU 38`, `M`, `60 m` or `one_size`.
- `equipment_availability` is `TRUE` / `FALSE` in SQL (1 / 0 when displayed) and `true` / `false` in JSON. False means the item cannot currently be used, for example because it is in use or needs maintenance.
- `equipment_condition`: `new`, `good` or `needs_maintenance`.
- Each Equipment record represents one physical item. This model tracks the current borrower only, not loan or maintenance history.
- When `Equipment.user_id` is not `NULL`, `equipment_availability` must be `FALSE`. Both fields must be changed together when assigning a borrower.
- `user_id = NULL` does not necessarily mean the equipment is available: it may be in maintenance.

### Borrow and return equipment

Run the following examples in the MySQL client. The first example assigns item 3 to user 7:

```sql
UPDATE Equipment
SET user_id = 7, equipment_availability = FALSE
WHERE equipment_id = 3;
```

To return that item, clear the borrower. Set availability to TRUE only if the item is fit for use:

```sql
UPDATE Equipment
SET user_id = NULL, equipment_availability = TRUE
WHERE equipment_id = 3;
```

These are examples, not commands executed automatically by the project.

## Run the database

Use **MySQL 8.0.16 or later** (not SQLite). From the repository root, connect:

```sh
mysql --default-character-set=utf8mb4 -u YOUR_MYSQL_USER -p
```

Then run these scripts in order, or execute each full script in MySQL Workbench:

```sql
SOURCE data/1_creation.sql;
SOURCE data/2_constraints.sql;
SOURCE data/3_insertion.sql;
SOURCE data/4_queries.sql;
```

**Warning:** `1_creation.sql` drops the five existing tables and deletes their data. Run only on the project/demo database. Run constraints and inserts once per rebuild. Stop if a script reports an error.

## Sample JSON data

`data/database.json` contains the same IDs and records as the SQL inserts: **10 climbing areas, 12 users, 12 routes, 14 attempts and 10 equipment items**. Every table has at least 10 records. These are demonstration records, not verified biographies, contact details or climbing-area information.

Dates use `YYYY-MM-DD`; attempt date-times use `YYYY-MM-DD HH:mm:ss`. Use a consistent database-session time zone for TIMESTAMP values.