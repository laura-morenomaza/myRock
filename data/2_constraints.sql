USE myrock;

ALTER TABLE `User`
    ADD PRIMARY KEY (user_id),
    MODIFY user_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD UNIQUE (email);

ALTER TABLE `ClimbingArea`
    ADD PRIMARY KEY (area_id),
    MODIFY area_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD CHECK (area_type IN ('indoor', 'outdoor'));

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
    ADD CHECK (equipment_condition IN ('new', 'good', 'needs_maintenance'));