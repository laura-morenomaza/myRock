USE climbing_gym;

-- 1. Active Routes per Gym with Difficulty and Profile
SELECT 
    g.gym_name,
    g.city,
    g.country,
    r.route_name,
    r.route_type,
    r.difficulty_level,
    r.wall_profile,
    r.route_color,
    r.opening_date
FROM `Route` r
JOIN `Gym` g ON r.gym_id = g.gym_id
WHERE r.route_status = 'active'
ORDER BY g.gym_name, r.route_type, r.difficulty_level;

-- 2. Climber Performance and Logbook Overview
SELECT 
    CONCAT(u.first_name, ' ', u.last_name) AS climber_name,
    u.climbing_level,
    u.user_role,
    COUNT(ca.attempt_id) AS total_attempts,
    SUM(CASE WHEN ca.result = 'completed' THEN 1 ELSE 0 END) AS total_sends,
    SUM(CASE WHEN ca.result = 'failed' THEN 1 ELSE 0 END) AS total_falls,
    ROUND(AVG(ca.duration_seconds), 1) AS avg_duration_sec,
    ROUND(AVG(ca.perceived_difficulty), 2) AS avg_perceived_difficulty
FROM `User` u
LEFT JOIN `ClimbingAttempt` ca ON u.user_id = ca.user_id
GROUP BY u.user_id, u.first_name, u.last_name, u.climbing_level, u.user_role
ORDER BY total_sends DESC, total_attempts DESC;

-- 3. Detailed Route Completion and Popularity Metrics
SELECT 
    r.route_name,
    r.difficulty_level,
    r.route_type,
    r.wall_profile,
    r.route_status,
    g.gym_name,
    COUNT(ca.attempt_id) AS total_logged_attempts,
    SUM(CASE WHEN ca.result = 'completed' THEN 1 ELSE 0 END) AS successful_sends,
    ROUND(
        (SUM(CASE WHEN ca.result = 'completed' THEN 1 ELSE 0 END) / NULLIF(COUNT(ca.attempt_id), 0)) * 100, 
        1
    ) AS success_rate_percentage,
    ROUND(AVG(ca.perceived_difficulty), 1) AS community_rating_1_to_5
FROM `Route` r
JOIN `Gym` g ON r.gym_id = g.gym_id
LEFT JOIN `ClimbingAttempt` ca ON r.route_id = ca.route_id
GROUP BY r.route_id, r.route_name, r.difficulty_level, r.route_type, r.wall_profile, r.route_status, g.gym_name
ORDER BY total_logged_attempts DESC;

-- 4. Full Attempt History Log with Notes and Context
SELECT 
    ca.attempt_id,
    ca.attempt_datetime,
    CONCAT(u.first_name, ' ', u.last_name) AS climber,
    r.route_name,
    r.route_type,
    g.gym_name,
    ca.result,
    ca.duration_seconds,
    ca.perceived_difficulty,
    ca.notes
FROM `ClimbingAttempt` ca
JOIN `User` u ON ca.user_id = u.user_id
JOIN `Route` r ON ca.route_id = r.route_id
JOIN `Gym` g ON r.gym_id = g.gym_id
ORDER BY ca.attempt_datetime DESC;

-- 5. Data Integrity Audit: Verify Attempts Match Route Window Trigger Rules
SELECT 
    ca.attempt_id,
    ca.attempt_datetime,
    r.route_name,
    r.opening_date,
    r.removal_date,
    CASE 
        WHEN ca.attempt_datetime < r.opening_date THEN 'INVALID: Before opening'
        WHEN r.removal_date IS NOT NULL AND ca.attempt_datetime >= r.removal_date THEN 'INVALID: On/after removal'
        ELSE 'VALID'
    END AS trigger_compliance
FROM `ClimbingAttempt` ca
JOIN `Route` r ON ca.route_id = r.route_id;

-- 6. Summary Count per Table
SELECT 'Gym' AS table_name, COUNT(*) AS record_count FROM `Gym`
UNION ALL
SELECT 'User', COUNT(*) FROM `User`
UNION ALL
SELECT 'Route', COUNT(*) FROM `Route`
UNION ALL
SELECT 'ClimbingAttempt', COUNT(*) FROM `ClimbingAttempt`;