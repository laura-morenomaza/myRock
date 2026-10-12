USE myrock;

-- Demo parameters; a future backend must get the user ID from the logged-in session.
-- Running this file reads data only. Change the parameters to try different results.
SET @current_user_id = 4;
SET @area_search = NULL;
SET @area_type = NULL;
SET @route_search = NULL;
SET @route_type = NULL;
SET @difficulty_level = NULL;
SET @route_area_id = NULL;

-- NON-CRUD 1: Search and filter the climbing areas by name, address and type.
SELECT
    g.area_id,
    g.area_name,
    g.area_type,
    g.address,
    g.city,
    g.country,
    g.latitude,
    g.longitude,
    COUNT(r.route_id) AS available_routes
FROM `ClimbingArea` g
LEFT JOIN `Route` r
    ON r.area_id = g.area_id
    AND r.route_status = 'active'
WHERE (@area_search IS NULL
        OR g.area_name LIKE CONCAT('%', @area_search, '%')
        OR g.address LIKE CONCAT('%', @area_search, '%'))
  AND (@area_type IS NULL OR g.area_type = @area_type)
GROUP BY
    g.area_id,
    g.area_name,
    g.area_type,
    g.address,
    g.city,
    g.country,
    g.latitude,
    g.longitude
ORDER BY g.area_name;

-- NON-CRUD 2: Show personal logbook statistics.
SELECT
    COUNT(*) AS total_attempts,
    COALESCE(SUM(result = 'completed'), 0) AS completed_attempts,
    COALESCE(SUM(result = 'failed'), 0) AS failed_attempts,
    COUNT(DISTINCT route_id) AS attempted_routes,
    COUNT(DISTINCT CASE WHEN result = 'completed' THEN route_id END) AS completed_routes,
    COALESCE(
        ROUND(100.0 * SUM(CASE WHEN result = 'completed' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0)),
        0
    ) AS success_rate,
    AVG(duration_seconds) AS average_duration_seconds
FROM `ClimbingAttempt`
WHERE user_id = @current_user_id;

-- Search active route by name, type and difficulty level.
SELECT
    r.route_id,
    r.route_name,
    r.route_type,
    r.difficulty_level,
    r.wall_profile,
    r.route_status,
    g.area_id,
    g.area_name,
    g.city,
    g.country
FROM `Route` r
JOIN `ClimbingArea` g ON r.area_id = g.area_id
WHERE r.route_status = 'active'
  AND (@route_area_id IS NULL OR r.area_id = @route_area_id)
  AND (@route_search IS NULL OR r.route_name LIKE CONCAT('%', @route_search, '%'))
  AND (@route_type IS NULL OR r.route_type = @route_type)
  AND (@difficulty_level IS NULL OR r.difficulty_level = @difficulty_level)
ORDER BY g.area_name, r.route_type, r.difficulty_level;

-- Display personal logbook for the authenticated climber.
SELECT
    ca.attempt_id,
    ca.attempt_datetime,
    ca.result,
    ca.duration_seconds,
    ca.perceived_difficulty,
    ca.notes,
    r.route_id,
    r.route_name,
    r.route_type,
    r.difficulty_level,
    g.area_name
FROM `ClimbingAttempt` ca
JOIN `Route` r ON ca.route_id = r.route_id
JOIN `ClimbingArea` g ON r.area_id = g.area_id
WHERE ca.user_id = @current_user_id
ORDER BY ca.attempt_datetime DESC, ca.attempt_id DESC;

-- Display equipment inventory with its climbing area and current borrower.
SELECT
    e.equipment_id,
    g.area_name,
    e.user_id,
    CONCAT(u.first_name, ' ', u.last_name) AS current_borrower,
    e.equipment_type,
    e.equipment_weight,
    e.equipment_size,
    e.equipment_availability,
    e.equipment_condition
FROM `Equipment` e
JOIN `ClimbingArea` g ON e.area_id = g.area_id
LEFT JOIN `User` u ON e.user_id = u.user_id
WHERE g.area_type = 'indoor'
ORDER BY g.area_id, e.equipment_id;

-- Worldwide map: show any registered climbing area with a complete location.
SELECT area_id, area_name, area_type, address, city, country, latitude, longitude
FROM ClimbingArea
WHERE latitude IS NOT NULL AND longitude IS NOT NULL
ORDER BY country, city, area_name;

-- Display current user's loans, including the owning indoor gym.
SELECT e.equipment_id, e.equipment_type, e.equipment_size,
       e.equipment_condition, g.area_name
FROM Equipment e
JOIN ClimbingArea g ON g.area_id = e.area_id
WHERE e.user_id = @current_user_id AND g.area_type = 'indoor'
ORDER BY g.area_name, e.equipment_id;

-- Optional learning examples: these comments do not execute.
-- Borrow item 1 only if it is still available. One affected row means success;
-- zero means it cannot currently be borrowed. The SQL update checks atomically.
-- UPDATE Equipment
-- SET user_id = @current_user_id, equipment_availability = FALSE
-- WHERE equipment_id = 1 AND user_id IS NULL
--   AND equipment_availability = TRUE
--   AND equipment_condition IN ('new', 'good');
-- SELECT ROW_COUNT() AS borrowed;

-- Return only an item currently borrowed by this user.
-- UPDATE Equipment
-- SET user_id = NULL, equipment_availability = TRUE
-- WHERE equipment_id = 1 AND user_id = @current_user_id
--   AND equipment_condition IN ('new', 'good');
-- SELECT ROW_COUNT() AS returned;

-- Administrator maintenance: return borrowed items before marking maintenance.
-- UPDATE Equipment
-- SET equipment_condition = 'needs_maintenance', equipment_availability = FALSE
-- WHERE equipment_id = 1 AND user_id IS NULL;
-- UPDATE Equipment
-- SET equipment_condition = 'good', equipment_availability = TRUE
-- WHERE equipment_id = 1 AND user_id IS NULL
--   AND equipment_condition = 'needs_maintenance';

-- Checking who is logged in and enforcing administrator permissions remain
-- future backend work. SQL session variables are demonstration inputs only.
