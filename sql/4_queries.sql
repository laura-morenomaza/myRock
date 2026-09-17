USE climbing_gym;

-- NON-CRUD: Active routes per gym with difficulty and profile
SELECT 
    g.gym_name,
    g.city,
    g.country,
    r.route_name,
    r.route_type,
    r.difficulty_level,
    r.wall_profile
FROM `Route` r
JOIN `Gym` g ON r.gym_id = g.gym_id
WHERE r.route_status = 'active'
ORDER BY g.gym_name, r.route_type, r.difficulty_level;


-- NON-CRUD: Full attempt history made by all users
SELECT 
    ca.attempt_id,
    ca.attempt_datetime,
    ca.result,
    CONCAT(u.first_name, ' ', u.last_name) AS climber,
    r.route_name,
    r.route_type,
    g.gym_name
FROM `ClimbingAttempt` ca
JOIN `User` u ON ca.user_id = u.user_id
JOIN `Route` r ON ca.route_id = r.route_id
JOIN `Gym` g ON r.gym_id = g.gym_id
ORDER BY ca.attempt_datetime DESC;


-- Non-CRUD: Count available routes per gym
-- The condition belongs in the JOIN so gyms with no active routes return zero.
SELECT
    g.gym_id,
    g.gym_name,
    COUNT(r.route_id) AS available_routes
FROM `Gym` g
LEFT JOIN `Route` r ON r.gym_id = g.gym_id AND r.route_status = 'active'
GROUP BY g.gym_id, g.gym_name
ORDER BY g.gym_id;