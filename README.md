# Climbing Gym Database

## Project members

- [Taha Ezzahraoui](https://github.com/tahaezzahraoui)
- [Laura Moreno Maza](https://github.com/laura-morenomaza)
- [Mathis Poggi](https://github.com/matpoggi)

## Project topic

We propose to develop a database inspired by Antrebloc, a **climbing gym located in Villejuif**, near Paris. The application will **record the routes available in each climbing gym and every individual climbing attempt made by a user**.

The project focuses on four entities: `User`, `Gym`, `Route` and `ClimbingAttempt`.

## Repository structure

| Path | Contents |
| --- | --- |
| [docs/climbing_gym_diagrams.pdf](docs/climbing_gym_diagrams.pdf) | Both diagrams in one PDF: entity-relationship diagram and relational table diagram. |
| [sql/1_creation.sql](sql/1_creation.sql) | Database and table creation. |
| [sql/2_constraints.sql](sql/2_constraints.sql) | Primary and foreign keys, automatic IDs, constraints and validation triggers. |
| [sql/3_insertion.sql](sql/3_insertion.sql) | Sample data for all four tables. |
| [sql/4_queries.sql](sql/4_queries.sql) | Example queries, statistics, date-integrity audit and row counts. |
| [.gitignore](.gitignore) | Local configuration, editor files and generated files excluded from Git. |
| [LICENSE](LICENSE) | MIT license. |

## Run the SQL database

Use **MySQL 8.0.16 or later**; the scripts also target MySQL 9. They use MySQL-specific collation, checks and trigger syntax and are not intended for SQLite or MariaDB.

From the repository root, connect with a MySQL account allowed to create the database, tables and triggers:

```bash
mysql --default-character-set=utf8mb4 -u YOUR_MYSQL_USER -p
```

Then execute the scripts in this order in the MySQL client:

```sql
SOURCE sql/1_creation.sql;
SOURCE sql/2_constraints.sql;
SOURCE sql/3_insertion.sql;
SOURCE sql/4_queries.sql;
```

Alternatively, open and execute each complete script in MySQL Workbench in the same order. Execute the entire constraints script, including its `DELIMITER` directives.

**Rebuilding deletes existing project data:** `1_creation.sql` drops and recreates the four tables. Run the constraints and insertion scripts once per rebuild; rerunning them alone will encounter existing objects or duplicate IDs. Stop and resolve any SQL error before continuing to the next file.

The final query should report **10 gyms, 12 users, 12 routes and 14 climbing attempts**. All 14 rows in the attempt-date audit should be `VALID`. Use a consistent session time zone when importing or querying `TIMESTAMP` values.

## Main entities and tables

Entity names use **PascalCase**, and attribute names use **snake_case**. Each entity has at least five non-key fields.

### User

- Primary key: `user_id`
- Attributes: `first_name`, `last_name`, `date_of_birth`, `email`, `phone_number`, `climbing_level`, `registration_date`, `user_role`
- `email` must be unique.
- Allowed values for `user_role`: `climber`, `route_setter`, `both`.

### Gym

- Primary key: `gym_id`
- Attributes: `gym_name`, `street_address`, `city`, `postal_code`, `country`, `phone_number`, `contact_email`

### Route

- Primary key: `route_id`
- Foreign key: `gym_id` references `Gym.gym_id`.
- Attributes: `route_name`, `route_type`, `difficulty_level`, `wall_profile`, `route_color`, `opening_date`, `removal_date`, `route_status`
- Values for `route_type`: `boulder` (bloc) or `roped_route` (voie with a rope).
- Values for `wall_profile`: `slab` (dalle), `vertical` or `overhang` (devers).
- Values for `route_status`: `active`, `closed`, `retired`.
- `removal_date` is optional and represents the first date on which a removed route is unavailable.

### ClimbingAttempt

- Primary key: `attempt_id`
- Foreign keys: `user_id` references `User.user_id`; `route_id` references `Route.route_id`.
- Attributes: `attempt_datetime`, `result`, `duration_seconds`, `perceived_difficulty`, `notes`
- Values for `result`: `completed` or `failed`.
- `duration_seconds`, `perceived_difficulty` and `notes` are optional.
- Each record represents **one individual attempt**. The number of attempts is calculated by counting records, rather than stored in a `number_of_attempts` attribute.

## Relationships

- A `Gym` can contain zero or many routes. Each `Route` belongs to exactly one gym.
- A `User` can record zero or many attempts. Each `ClimbingAttempt` belongs to exactly one user.
- A `Route` can have zero or many attempts. Each `ClimbingAttempt` concerns exactly one route.
- A user may attempt the same route multiple times, including after completing it.

## Planned CRUD and non-CRUD functions

The planned application will allow users to create, read, update and delete records in all four tables, subject to the referential-integrity rules below.
The two planned non-CRUD functions are counting available routes per gym and calculating a user's success rate (successful attempts / total attempts * 100). A user with no attempts has no defined success rate.

## Additional business rules and functions

- Calculate the number of currently available routes in each gym by counting routes with `route_status = 'active'`. This count is derived, not stored in `Gym`.
- Filter available routes by gym, route type, difficulty level and wall profile.
- Record the date, time and result of each individual climbing attempt.
- Display all routes completed by a selected user.
- Calculate the total number of attempts made by a user or on a route.
- Calculate the number of distinct users who completed a selected route.
- Identify the most frequently completed routes.
- Prevent duplicate email addresses for users.
- Validate route types, wall profiles, route statuses, attempt results and climbing levels.
- Require a route's removal date, when provided, to be later than its opening date.
- Require attempt durations, when provided, to be non-negative.
- Require perceived difficulty, when provided, to be between 1 and 5.
- Prevent attempts before a route's opening date or on or after its removal date.
- Prevent the deletion of gyms, users or routes that are still referenced by routes or climbing attempts.

## Database diagrams

The [single diagrams PDF](docs/climbing_gym_diagrams.pdf) contains an entity-relationship diagram (page 1) and a relational table diagram (page 2), showing the four entities above, their relationships, attributes, data types, primary keys and foreign keys.
