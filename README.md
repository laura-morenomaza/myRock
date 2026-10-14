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

