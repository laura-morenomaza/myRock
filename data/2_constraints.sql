USE myrock;

ALTER TABLE `User`
    ADD PRIMARY KEY (user_id),
    MODIFY user_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD UNIQUE (email),
    ADD CHECK (user_role IN ('climber', 'administrator'));

ALTER TABLE `ClimbingArea`
    ADD PRIMARY KEY (area_id),
    MODIFY area_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD CHECK (area_type IN ('indoor', 'outdoor')),
    ADD CHECK ((latitude IS NULL AND longitude IS NULL) OR (latitude IS NOT NULL AND longitude IS NOT NULL)),
    ADD CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    ADD CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180);

ALTER TABLE `Route`
    ADD PRIMARY KEY (route_id),
    MODIFY route_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD FOREIGN KEY (area_id) REFERENCES `ClimbingArea` (area_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CHECK (route_type IN ('boulder', 'route', 'multi_pitch')),
    ADD CHECK (wall_profile IN ('slab', 'vertical', 'overhang')),
    ADD CHECK (route_status IN ('active', 'closed', 'retired'));

ALTER TABLE `ClimbingAttempt`
    ADD PRIMARY KEY (attempt_id),
    MODIFY attempt_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD FOREIGN KEY (user_id) REFERENCES `User` (user_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD FOREIGN KEY (route_id) REFERENCES `Route` (route_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CHECK (result IN ('completed', 'failed')),
    ADD CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
    ADD CHECK (perceived_difficulty IS NULL OR perceived_difficulty BETWEEN 1 AND 5);

ALTER TABLE `Equipment`
    ADD PRIMARY KEY (equipment_id),
    MODIFY equipment_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD FOREIGN KEY (user_id) REFERENCES `User` (user_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CHECK (user_id IS NULL OR equipment_availability = FALSE),
    ADD FOREIGN KEY (area_id) REFERENCES `ClimbingArea` (area_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CHECK (equipment_weight > 0),
    ADD CHECK (equipment_availability IN (0, 1)),
    ADD CHECK (equipment_condition IN ('new', 'good', 'needs_maintenance')),
    ADD CHECK (equipment_condition <> 'needs_maintenance' OR (user_id IS NULL AND equipment_availability = FALSE));

-- Equipment belongs only to indoor gyms. A CHECK cannot read another table.
-- These triggers also prevent changing an equipment-owning gym to outdoor.
DELIMITER $$

CREATE TRIGGER equipment_indoor_insert
BEFORE INSERT ON Equipment
FOR EACH ROW
BEGIN
    DECLARE owner_type VARCHAR(20);
    SELECT area_type INTO owner_type FROM ClimbingArea
    WHERE area_id = NEW.area_id FOR SHARE;
    IF owner_type IS NULL OR owner_type <> 'indoor' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Equipment must belong to an indoor gym.';
    END IF;
END$$

CREATE TRIGGER equipment_indoor_update
BEFORE UPDATE ON Equipment
FOR EACH ROW
BEGIN
    DECLARE owner_type VARCHAR(20);
    SELECT area_type INTO owner_type FROM ClimbingArea
    WHERE area_id = NEW.area_id FOR SHARE;
    IF owner_type IS NULL OR owner_type <> 'indoor' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Equipment must belong to an indoor gym.';
    END IF;
END$$

CREATE TRIGGER climbing_area_keep_equipment_indoor
BEFORE UPDATE ON ClimbingArea
FOR EACH ROW
BEGIN
    DECLARE existing_item INTEGER DEFAULT NULL;
    IF NEW.area_type = 'outdoor' AND OLD.area_type = 'indoor' THEN
        SELECT equipment_id INTO existing_item FROM Equipment
        WHERE area_id = OLD.area_id LIMIT 1 FOR SHARE;
        IF existing_item IS NOT NULL THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Reassign equipment before changing this gym to outdoor.';
        END IF;
    END IF;
END$$

DELIMITER ;
