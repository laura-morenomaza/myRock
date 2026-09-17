USE climbing_gym;

ALTER TABLE `User`
    ADD PRIMARY KEY (user_id),
    MODIFY user_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD UNIQUE (email);

ALTER TABLE `Gym`
    ADD PRIMARY KEY (gym_id),
    MODIFY gym_id INTEGER NOT NULL AUTO_INCREMENT;

ALTER TABLE `Route`
    ADD PRIMARY KEY (route_id),
    MODIFY route_id INTEGER NOT NULL AUTO_INCREMENT,
    ADD FOREIGN KEY (gym_id) REFERENCES `Gym` (gym_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    ADD CHECK (route_type IN ('boulder', 'roped_route')),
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