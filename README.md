# myRock

## Table of contents

- [Project members](#project-members)
- [Project topic](#project-topic)
- [Class diagram](CLASS_DIAGRAM.md)
- [Project structure](#project-structure)
- [Entities and attributes](#entities-and-attributes)
- [Actors and permissions](#actors-and-permissions)
- [CRUD functionality by page](#crud-functionality-by-page)
- [NON-CRUD functions](#non-crud-functions)

## Project members

- [Taha Ezzahraoui](https://github.com/tahaezzahraoui)
- [Laura Moreno Maza](https://github.com/laura-morenomaza)
- [Mathis Poggi](https://github.com/matpoggi)

## Project topic

**myRock** is a climbing logbook for indoor and outdoor climbing. The web application records climbing areas, their boulders and routes, the equipment available in an indoor gym and every individual attempt made by a user. 

## Project structure

| Directory | Contents |
| --- | --- |
| [`backend/`](backend/README.md) | Express server, API routes in `controllers/`, application logic in `utils/logic/`, MySQL repositories in `utils/repository/`, and public server files in `static/` |
| [`frontend/`](frontend/README.md) | Vue views in `src/views/`, page navigation in `src/router/`, images in `src/assets/`, and shared styles in `src/style.css` |
| [`data/`](data/) | MySQL schema, constraints, seed data, example queries, and the JSON dataset used by the remaining prototype views |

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

## CRUD functionality by page

CRUD means Create, Read, Update and Delete.

### Home

- **Read:** display the project introduction and navigation to the climbing catalog.
- **Create, Update, Delete:** no data-management operations on this page.

### Climbing Areas

- **Create (administrator):** add an indoor gym or outdoor climbing area.
- **Read (everyone):** browse areas and view their name, type, address, city, country, coordinates and associated routes.
- **Update (administrator):** edit area details and location. An indoor gym with equipment cannot become an outdoor area until its equipment is reassigned.
- **Delete (administrator):** delete an area only when no routes or equipment reference it.

### Routes

- **Create (administrator):** add a boulder, route or multi-pitch route to a climbing area.
- **Read (everyone):** browse routes and view their climbing area, difficulty, wall profile and status.
- **Update (administrator):** edit route details, close a route temporarily, reopen it or retire it.
- **Delete (administrator):** delete a route only when no climbing attempts reference it; retiring a route preserves its history.

### Equipment

- **Create (administrator):** add equipment to an indoor gym with its type, size, weight and condition.
- **Read (climber and administrator):** browse the inventory and check availability and condition. The current prototype also exposes this list without authentication.
- **Update (climber):** borrow available equipment or return equipment currently borrowed by that climber. These actions update the borrower and availability; they do not create a separate loan record.
- **Update (administrator):** edit equipment details, mark unborrowed equipment for maintenance and reactivate it after maintenance.
- **Delete (administrator):** remove equipment records from the inventory.

### Personal Logbook

- **Create (climber):** record an attempt on a selected route with its date, result, optional duration, perceived difficulty and notes.
- **Read (climber):** view only their own attempt history and the associated routes and areas.
- **Update (climber):** edit only their own attempts.
- **Delete (climber):** delete only their own attempts.
- Administrators inherit these personal features but cannot manage another climber's attempts.

### Registration and Login

- **Create (visitor):** register a climber account with a unique email address.
- **Read, Update, Delete:** no account-management operations on these forms.
- Login and logout manage authentication; they are not CRUD operations on the User table.

### User Administration

- **Create (administrator):** add a user account.
- **Read (administrator):** list users and view their account information, role and climbing level; password hashes must not be displayed.
- **Update (administrator):** edit user account information and roles.
- **Delete (administrator):** delete a user only when no attempts or currently borrowed equipment reference that user.

### Worldwide Map

- **Read (everyone):** display climbing areas with known coordinates and open their details.
- **Create, Update, Delete:** location changes belong to Climbing Areas administration.

### Personal Statistics

- **Read (climber):** view statistics calculated from their own attempts.
- **Create, Update, Delete:** statistics are calculated, not stored as separate records; changing an attempt changes the results.

Database foreign keys use ON DELETE RESTRICT: dependent records prevent deletion rather than being deleted automatically.

## NON-CRUD functions

The two NON-CRUD functions are:

1. **Search and filter the climbing catalog.** Visitors can search climbing areas by name or address, filter them by `indoor` or `outdoor`, search routes by name and filter routes by type or exact difficulty. The area result also counts its active routes.
2. **Calculate personal logbook statistics.** For the authenticated climber, the query returns the total attempts, the number of distinct completed routes and the success rate.

The personal attempt history, worldwide map markers and equipment inventory are standard READ queries. The equipment query joins `Equipment` to `ClimbingArea` and optionally to its current borrower (`User`). A LEFT JOIN keeps unborrowed equipment in the results.

