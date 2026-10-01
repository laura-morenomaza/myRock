USE myrock;

-- NON-CRUD: Active routes per climbing area with difficulty and profile
SELECT 
    g.area_name,
    g.city,
    g.country,
    r.route_name,
    r.route_type,
    r.difficulty_level,
    r.wall_profile
FROM `Route` r
JOIN `ClimbingArea` g ON r.area_id = g.area_id
WHERE r.route_status = 'active'
ORDER BY g.area_name, r.route_type, r.difficulty_level;


-- NON-CRUD: Full attempt history made by all users
SELECT 
    ca.attempt_id,
    ca.attempt_datetime,
    ca.result,
    CONCAT(u.first_name, ' ', u.last_name) AS climber,
    r.route_name,
    r.route_type,
    g.area_name
FROM `ClimbingAttempt` ca
JOIN `User` u ON ca.user_id = u.user_id
JOIN `Route` r ON ca.route_id = r.route_id
JOIN `ClimbingArea` g ON r.area_id = g.area_id
ORDER BY ca.attempt_datetime DESC;


-- Non-CRUD: Count available routes per climbing area
-- The condition belongs in the JOIN so climbing areas with no active routes return zero.
SELECT
    g.area_id,
    g.area_name,
    COUNT(r.route_id) AS available_routes
FROM `ClimbingArea` g
LEFT JOIN `Route` r ON r.area_id = g.area_id AND r.route_status = 'active'
GROUP BY g.area_id, g.area_name
ORDER BY g.area_id;


-- NON-CRUD: Equipment inventory by climbing area, with current borrower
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
ORDER BY g.area_id, e.equipment_id;