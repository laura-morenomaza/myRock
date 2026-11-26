# myRock

## Table of contents

- [Project members](#project-members)
- [Project topic](#project-topic)
- [Actors and permissions](#actors-and-permissions)
- [CRUD functionality](#crud-functionality)
- [Non-CRUD functions](#non-crud-functions)
- [Project structure](#project-structure)
- [Entities and attributes](#entities-and-attributes)
- [Class diagram](CLASS_DIAGRAM.md)

## Project members

- [Taha Ezzahraoui](https://github.com/tahaezzahraoui)
- [Laura Moreno Maza](https://github.com/laura-morenomaza)
- [Mathis Poggi](https://github.com/matpoggi)

## Project topic

**myRock** is a climbing logbook for indoor and outdoor climbing. The web application records climbing areas, their boulders and routes, and every individual attempt made by a user. Visitors can discover the catalog and climbing areas worldwide on a map. Registered climbers manage their own logbook and equipment loans, while administrators manage the shared catalog and user accounts.

## Actors and permissions

- **Visitor.** Browse climbing areas and routes, view their details, and explore areas with known coordinates on the worldwide map. Visitors can register with a unique email address and log in.

- **Climber.** Retain public access, manage their own climbing attempts, and view personal statistics. Climbers can check equipment availability, borrow available items, return items they borrowed, and log out.

- **Administrator.** Inherit climber permissions and manage climbing areas, routes, equipment, and user accounts. Logbook access remains limited to their own attempts.

## CRUD functionality

CRUD stands for Create, Read, Update, and Delete. The permissions above govern access to stored records. Foreign keys use `ON DELETE RESTRICT` to prevent deletion of referenced records. Retiring a route preserves its attempt history.

## Non-CRUD functions

- **Catalog search and filtering.** Search areas by name or address and filter by indoor or outdoor type. Search routes by name and filter by type or exact difficulty. Area results show the number of active routes.

- **Personal statistics.** Calculate total attempts, distinct routes completed, and success rate from the signed-in climber's logbook.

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
