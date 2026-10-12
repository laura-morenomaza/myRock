# myRock

## Table of contents

- [Project members](#project-members)
- [Project topic](#project-topic)
- [Repository structure](#repository-structure)
- [Entities and attributes](#entities-and-attributes)
- [Actors and permissions](#actors-and-permissions)
- [NON-CRUD functions](#non-crud-functions)
- [Run the database](#run-the-database)

## Project members

- [Taha Ezzahraoui](https://github.com/tahaezzahraoui)
- [Laura Moreno Maza](https://github.com/laura-morenomaza)
- [Mathis Poggi](https://github.com/matpoggi)

## Project topic

**myRock** is a climbing logbook for indoor and outdoor climbing. The web application records climbing areas, their boulders and routes, and every individual attempt made by a user. Visitors can discover the catalog and climbing areas worldwide on a map. Registered climbers manage their own logbook and equipment loans, while administrators manage the shared catalog and user accounts.


## Repository structure

- [data/diagrams.pdf](data/diagrams.pdf): illustrated database and use-case report.
- [data/frontend.json](data/frontend.json): public sample catalogue, without accounts or borrower IDs.
- [data/1_creation.sql](data/1_creation.sql): DROP and CREATE statements.
- [data/2_constraints.sql](data/2_constraints.sql): keys, automatic IDs and basic validation.
- [data/3_insertion.sql](data/3_insertion.sql): sample records.
- [data/4_queries.sql](data/4_queries.sql): catalog discovery, map data, personal logbook, statistics and equipment inventory.
- [data/database.json](data/database.json): the same sample records in JSON.
- `.gitignore`: excluded local files.
- `LICENSE`: MIT license.

## Entities and attributes

| Entity | Primary key | Foreign keys | Non-key fields |
| --- | --- | --- | --- |
| User | `user_id` | None | `first_name`, `last_name`, `email`, `password_hash`, `user_role`, `climbing_level`, `registration_date` |
| ClimbingArea | `area_id` | None | `area_name`, `area_type`, `address`, `city`, `country`, `latitude`, `longitude` |
| Route | `route_id` | `area_id` | `route_name`, `route_type`, `difficulty_level`, `wall_profile`, `route_status` |
| ClimbingAttempt | `attempt_id` | `user_id`, `route_id` | `attempt_datetime`, `result`, `duration_seconds`, `perceived_difficulty`, `notes` |
| Equipment | `equipment_id` | `area_id`, `user_id` (optional) | `equipment_type`, `equipment_weight`, `equipment_size`, `equipment_availability`, `equipment_condition` |


## Actors and permissions

- A **Visitor** browses, searches and filters climbing areas and routes, views their details, explores climbing areas worldwide on the map, creates an account and logs in.
- A **Climber** is a registered user and inherits the visitor features. A climber records, reads, updates and deletes only their own attempts, views personal statistics, borrows or returns equipment and logs out.
- An **Administrator** is a climber with additional permissions to manage users, climbing areas, routes and equipment. Administrators do not manage other climbers' attempts.
- Marking equipment for maintenance and reactivating it are specialized equipment-management actions. The database represents these actions with `equipment_condition` and `equipment_availability`; there is no separate `damaged` or `decommissioned` state.

## NON-CRUD functions

The two NON-CRUD functions are:

1. **Search and filter the climbing catalog.** Visitors can search climbing areas by name or address, filter them by `indoor` or `outdoor`, search routes by name and filter routes by type or exact difficulty. The area result also counts its active routes.
2. **Calculate personal logbook statistics.** For the authenticated climber, the query returns the total attempts, the number of distinct completed routes and the success rate.

The personal attempt history, worldwide map markers and equipment inventory are standard READ queries. The equipment query joins `Equipment` to `ClimbingArea` and optionally to its current borrower (`User`). A LEFT JOIN keeps unborrowed equipment in the results.

## Basic business rules

- User email addresses must be unique.
- `user_role`: `climber` or `administrator`. An administrator is also a registered climber and receives additional catalog-management permissions.
- `password_hash` is optional for now and is `NULL` in all sample accounts. No password hashing or login implementation is provided; these are future learning tasks. Do not store readable passwords in this field.
- `area_type`: `indoor` or `outdoor`.
- Coordinates are optional, but latitude and longitude must be either both supplied or both `NULL`. Latitude is between -90 and 90; longitude is between -180 and 180. The map includes registered sites worldwide when both coordinates are supplied. The catalogue still includes sites without coordinates.
- `route_type`: `boulder`, `route` (single-pitch route) or `multi_pitch` (grande voie).
- `wall_profile`: `slab` (dalle), `vertical` or `overhang` (devers).
- `route_status`: `active`, `closed` or `retired`.
- Attempt `result`: `completed` or `failed`.
- A climber may read, update and delete only attempts whose `user_id` matches the authenticated account. The SQL demonstration uses `@current_user_id`; the backend must obtain this ID from the authenticated session rather than from client input.
- `duration_seconds`, `perceived_difficulty` and `notes` are optional.
- Duration must be non-negative when supplied. Perceived difficulty must be between 1 and 5.
- Climbing levels and route grades are text; no grade-format validator is implemented.
- Referenced climbing areas, users and routes cannot be deleted. A climbing area with routes or equipment cannot be deleted. A user with attempts or currently borrowed equipment cannot be deleted. Return or reassign borrowed equipment before deleting its borrower; existing attempts still restrict deletion. Retire routes to preserve attempt history.
- `equipment_weight` is stored in kilograms and must be positive.
- `equipment_size` is text: for example `EU 38`, `M`, `60 m` or `one_size`.
- `equipment_availability` is `TRUE` / `FALSE` in SQL (1 / 0 when displayed) and `true` / `false` in JSON. False means the item cannot currently be used, for example because it is in use or needs maintenance.
- `equipment_condition`: `new`, `good` or `needs_maintenance`.
- Equipment belongs only to indoor gyms. Three small SQL triggers reject outdoor assignments and prevent a gym with equipment from being changed to an outdoor area. Outdoor routes remain fully supported.
- Equipment marked `needs_maintenance` must be unavailable and have no borrower. Marking an item for maintenance sets `equipment_condition = 'needs_maintenance'` and `equipment_availability = FALSE`; reactivation requires a fit item with no current borrower.
- Each Equipment record represents one physical item. This model tracks the current borrower only, not loan or maintenance history.
- When `Equipment.user_id` is not `NULL`, `equipment_availability` must be `FALSE`. Both fields must be changed together when assigning a borrower.
- `user_id = NULL` does not necessarily mean the equipment is available: it may be in maintenance.

### Borrow and return equipment

The commented examples at the end of `data/4_queries.sql` explain borrowing,
returning and maintenance. They are not executed when the file is run.

Borrowing changes an item only if it is still available, unborrowed and fit for
use. If two people try to borrow the same item, only the first successful update
assigns it. Returning checks that the current user is the recorded borrower.
The affected-row count distinguishes success (1) from an unavailable item or
wrong borrower (0). A future backend must provide the authenticated user ID and
check permissions; these SQL examples do not implement authentication.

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