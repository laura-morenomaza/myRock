-- Climbing Gym Database - MySQL 9 (also compatible with MySQL 8.0.16+).
-- Run once after 1_creation.sql and before inserting any data.
-- To rebuild the database, rerun 1_creation.sql followed by this file.
-- Execute the whole script in MySQL Workbench or the mysql command-line client.

USE climbing_gym;

-- Primary keys identify individual records. Explicit IDs remain possible in
-- seed data; AUTO_INCREMENT also supports new records created by the backend.
ALTER TABLE `User`
    ADD CONSTRAINT pk_user PRIMARY KEY (user_id),
    MODIFY COLUMN user_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD CONSTRAINT uq_user_email UNIQUE (email),
    ADD CONSTRAINT chk_user_role
        CHECK (user_role IN ('climber', 'route_setter', 'both')),
    -- French-style grades: 1-3, or 4-9 with optional a/b/c and optional +.
    -- Examples: 3, 4+, 5a, 6b+, 7c. Lowercase letters are required.
    -- Keep the JSON data and frontend choices consistent with this format.
    ADD CONSTRAINT chk_user_climbing_level
        CHECK (REGEXP_LIKE(climbing_level, '^([1-3]|[4-9][abc]?[+]?)$', 'c'));

ALTER TABLE `Gym`
    ADD CONSTRAINT pk_gym PRIMARY KEY (gym_id),
    MODIFY COLUMN gym_id INTEGER NOT NULL AUTO_INCREMENT;

ALTER TABLE `Route`
    ADD CONSTRAINT pk_route PRIMARY KEY (route_id),
    MODIFY COLUMN route_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD CONSTRAINT fk_route_gym FOREIGN KEY (gym_id)
        REFERENCES `Gym` (gym_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CONSTRAINT chk_route_type
        CHECK (route_type IN ('boulder', 'roped_route')),
    ADD CONSTRAINT chk_route_wall_profile
        CHECK (wall_profile IN ('slab', 'vertical', 'overhang')),
    ADD CONSTRAINT chk_route_status
        CHECK (route_status IN ('active', 'closed', 'retired')),
    ADD CONSTRAINT chk_route_dates
        CHECK (removal_date IS NULL OR removal_date > opening_date);

ALTER TABLE `ClimbingAttempt`
    ADD CONSTRAINT pk_climbing_attempt PRIMARY KEY (attempt_id),
    MODIFY COLUMN attempt_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD CONSTRAINT fk_attempt_user FOREIGN KEY (user_id)
        REFERENCES `User` (user_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CONSTRAINT fk_attempt_route FOREIGN KEY (route_id)
        REFERENCES `Route` (route_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CONSTRAINT chk_attempt_result
        CHECK (result IN ('completed', 'failed')),
    ADD CONSTRAINT chk_attempt_duration
        CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
    ADD CONSTRAINT chk_attempt_perceived_difficulty
        CHECK (perceived_difficulty IS NULL OR perceived_difficulty BETWEEN 1 AND 5),
    ADD INDEX idx_attempt_route_datetime (route_id, attempt_datetime);

-- There is deliberately no UNIQUE(user_id, route_id): the same user may
-- attempt a route repeatedly, including after successfully completing it.
-- RESTRICT preserves attempts when users, routes or gyms are still referenced.
-- Retiring a route changes its status instead of deleting its history.

-- CHECK constraints cannot read another table, so triggers enforce the route
-- availability window. Opening day is included; removal day is excluded.
-- Current route_status is not checked: historical attempts remain valid.
-- Use the gym's local time zone consistently for all database connections,
-- because MySQL converts TIMESTAMP values using the session time zone.
DELIMITER $$

CREATE TRIGGER trg_attempt_before_insert
BEFORE INSERT ON `ClimbingAttempt`
FOR EACH ROW
BEGIN
    DECLARE route_opening DATE;
    DECLARE route_removal DATE;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET route_opening = NULL;

    -- A locking read prevents the route dates changing during validation.
    SELECT opening_date, removal_date INTO route_opening, route_removal
    FROM `Route`
    WHERE route_id = NEW.route_id
    FOR SHARE;

    IF route_opening IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'An attempt must reference an existing route.';
    ELSEIF NEW.attempt_datetime < route_opening
        OR (route_removal IS NOT NULL AND NEW.attempt_datetime >= route_removal) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Attempt must be on/after opening and before removal.';
    END IF;
END$$

CREATE TRIGGER trg_attempt_before_update
BEFORE UPDATE ON `ClimbingAttempt`
FOR EACH ROW
BEGIN
    DECLARE route_opening DATE;
    DECLARE route_removal DATE;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET route_opening = NULL;

    SELECT opening_date, removal_date INTO route_opening, route_removal
    FROM `Route`
    WHERE route_id = NEW.route_id
    FOR SHARE;

    IF route_opening IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'An attempt must reference an existing route.';
    ELSEIF NEW.attempt_datetime < route_opening
        OR (route_removal IS NOT NULL AND NEW.attempt_datetime >= route_removal) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Attempt must be on/after opening and before removal.';
    END IF;
END$$

-- Editing route dates must not invalidate attempts already recorded.
CREATE TRIGGER trg_route_before_update
BEFORE UPDATE ON `Route`
FOR EACH ROW
BEGIN
    DECLARE invalid_attempt_id INTEGER DEFAULT NULL;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET invalid_attempt_id = NULL;

    -- <=> compares nullable values safely, including two NULL removal dates.
    IF NOT (NEW.opening_date <=> OLD.opening_date)
        OR NOT (NEW.removal_date <=> OLD.removal_date) THEN
        SELECT attempt_id INTO invalid_attempt_id
        FROM `ClimbingAttempt`
        WHERE route_id = OLD.route_id
          AND (attempt_datetime < NEW.opening_date
               OR (NEW.removal_date IS NOT NULL
                   AND attempt_datetime >= NEW.removal_date))
        LIMIT 1
        FOR SHARE;

        IF invalid_attempt_id IS NOT NULL THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Route dates would invalidate an existing attempt.';
        END IF;
    END IF;
END$$

DELIMITER ;
