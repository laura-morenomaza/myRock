# Climbing Gym Database

## Project members

- Taha Ezzahraoui
- Laura Moreno Maza
- Mathis Poggi

## Project topic


We propose to develop a database inspired by Antrebloc, a **climbing gym located in Villejuif**, near Paris. The application will **record the routes available in each climbing gym and every individual climbing attempt made by a user**.

The project focuses on four entities: `User`, `Gym`, `Route` and `ClimbingAttempt`.

## Main entities and tables

Entity names use **PascalCase**, and attribute names use **snake_case**. Each entity has at least five non-key fields.

### User

- Primary key: `user_id`
- Attributes: `first_name`, `last_name`, `date_of_birth`, `email`, `phone_number`, `climbing_level`, `registration_date`, `user_role`
- `email` must be unique.
- Suggested values for `user_role`: `climber`, `route_setter`, `both`.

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

The application will allow users to create, read, update and delete records in all four tables. 
As non-CRUD functions, we have: count available routes per gym and calculate a user's sucess rate (sucessful attempts / total of attempts * 100).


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

## Database Diagrams

The project diagrams consist of an entity-relationship diagram and a relational table diagram showing the four entities above, their relationships, attributes, data types, primary keys and foreign keys.