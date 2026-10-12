USE myrock;

-- Fictional sample accounts have no password yet. Authentication is future work.

INSERT INTO `ClimbingArea` (area_id, area_name, area_type, address, city, country, latitude, longitude) VALUES
(1, 'Arkose Nation', 'indoor', '35 Rue des Grands Champs', 'Paris', 'France', 48.851, 2.401),
(2, 'Kletterzentrum Thalkirchen', 'indoor', 'Thalkirchner Str. 207', 'Munich', 'Germany', 48.102, 11.544),
(3, 'The Castle Climbing Centre', 'indoor', 'Green Lanes, Stoke Newington', 'London', 'United Kingdom', 51.571, -0.086),
(4, 'Sharma Climbing BCN', 'indoor', 'Carrer del Marroc 206', 'Barcelona', 'Spain', 41.409, 2.209),
(5, 'Climbing Stadium Arco', 'indoor', 'Via Caproni Maini 26', 'Arco', 'Italy', 45.917, 10.886),
(6, 'Kletterhalle Wien', 'indoor', 'Erzherzog-Karl-Strasse 108', 'Vienna', 'Austria', 48.24, 16.481),
(7, 'Fontainebleau Forest', 'outdoor', 'Fontainebleau Forest', 'Fontainebleau', 'France', 48.4047, 2.7016),
(8, 'Calanques Cliffs', 'outdoor', 'Calanques National Park', 'Marseille', 'France', 43.215, 5.438),
(9, 'Verdon Gorge', 'outdoor', 'Gorges du Verdon', 'La Palud-sur-Verdon', 'France', 43.779, 6.397),
(10, 'Ceuse Cliff', 'outdoor', 'Montagne de Ceuse', 'Sigoyer', 'France', 44.49, 5.95);

INSERT INTO `User` (user_id, first_name, last_name, email, password_hash, user_role, climbing_level, registration_date) VALUES
(1, 'Adam', 'Ondra', 'climber1@example.invalid', NULL, 'administrator', '9c', '2023-01-10'),
(2, 'Janja', 'Garnbret', 'climber2@example.invalid', NULL, 'climber', '9a', '2023-01-15'),
(3, 'Stefano', 'Ghisolfi', 'climber3@example.invalid', NULL, 'climber', '9b+', '2023-02-01'),
(4, 'Oriane', 'Bertone', 'climber4@example.invalid', NULL, 'climber', '8c', '2023-02-14'),
(5, 'Jakob', 'Schubert', 'climber5@example.invalid', NULL, 'climber', '9c', '2023-01-20'),
(6, 'Laura', 'Rogora', 'climber6@example.invalid', NULL, 'climber', '9a', '2023-03-05'),
(7, 'Shauna', 'Coxsey', 'climber7@example.invalid', NULL, 'climber', '8b+', '2023-03-20'),
(8, 'Alexander', 'Megos', 'climber8@example.invalid', NULL, 'climber', '9b+', '2023-01-25'),
(9, 'Matteo', 'Gamba', 'climber9@example.invalid', NULL, 'climber', '7c', '2023-04-10'),
(10, 'Camille', 'Lemoine', 'climber10@example.invalid', NULL, 'climber', '6c+', '2023-04-22'),
(11, 'Lukas', 'Gruber', 'climber11@example.invalid', NULL, 'climber', '5b', '2023-05-15'),
(12, 'Emma', 'Johansson', 'climber12@example.invalid', NULL, 'climber', '4+', '2023-06-01');

INSERT INTO `Route` (route_id, route_name, route_type, difficulty_level, wall_profile, route_status, area_id) VALUES
(1, 'Fontainebleau Traverse', 'boulder', '7A', 'slab', 'retired', 1),
(2, 'Bastille Dyno', 'boulder', '6C+', 'overhang', 'active', 1),
(3, 'Isar Prow', 'route', '8a', 'overhang', 'retired', 2),
(4, 'Bavarian Crimp', 'route', '6b+', 'vertical', 'active', 2),
(5, 'Hackney Crack', 'route', '5c', 'vertical', 'active', 3),
(6, 'Catalan Roof', 'boulder', '8B', 'overhang', 'retired', 4),
(7, 'Montjuïc Sloper', 'boulder', '7B+', 'slab', 'active', 4),
(8, 'Garda Edge', 'route', '8c', 'overhang', 'active', 5),
(9, 'Donau Corner', 'route', '6a', 'slab', 'active', 6),
(10, 'Cul de Chien Traverse', 'boulder', '6B', 'overhang', 'active', 7),
(11, 'Sormiou Arête', 'route', '7b', 'vertical', 'active', 8),
(12, 'Verdon Pillar', 'multi_pitch', '7A+', 'overhang', 'active', 9);

INSERT INTO `ClimbingAttempt` (attempt_id, user_id, route_id, attempt_datetime, result, duration_seconds, perceived_difficulty, notes) VALUES
(1, 4, 1, '2024-01-15 11:20:00', 'completed', 40, 3, 'Flashed the technical slab sequence.'),
(2, 10, 1, '2024-02-02 15:45:00', 'completed', 55, 4, 'Tested setters beta; holds needed fresh chalk.'),
(3, 12, 1, '2024-02-28 17:10:00', 'failed', 80, 5, 'Slipped off the volume smear.'),
(4, 4, 2, '2024-03-03 14:00:00', 'completed', 35, 2, 'Very dynamic jump, secure right heel.'),
(5, 8, 3, '2024-02-01 10:30:00', 'completed', 195, 4, 'Powerful endurance through the central roof.'),
(6, 1, 3, '2024-03-10 16:15:00', 'completed', 160, 3, 'Onsight attempt, great flow on the crimps.'),
(7, 11, 4, '2024-02-15 13:45:00', 'completed', 210, 3, 'Steady rhythm on the vertical wall.'),
(8, 7, 5, '2024-03-01 18:00:00', 'completed', 110, 2, 'Smooth jam technique throughout.'),
(9, 3, 6, '2024-02-10 12:30:00', 'completed', 45, 4, 'Hard compression move before top out.'),
(10, 2, 6, '2024-03-14 16:20:00', 'completed', 38, 3, 'Aggressive heel-hook unlocked the sequence.'),
(11, 6, 7, '2024-03-12 11:00:00', 'completed', 65, 3, 'Delicate balance on greasy slopers.'),
(12, 5, 8, '2024-02-25 15:00:00', 'completed', 280, 5, 'Crux mantle required full effort.'),
(13, 9, 8, '2024-03-20 17:30:00', 'failed', 210, 5, 'Pumped out at the fourth quickdraw.'),
(14, 12, 9, '2024-02-22 14:10:00', 'completed', 130, 2, 'Clean ascent, straightforward foot placements.');

INSERT INTO `Equipment` (equipment_id, user_id, equipment_type, equipment_weight, equipment_size, equipment_availability, equipment_condition, area_id) VALUES
(1, NULL, 'climbing_shoes', 0.45, 'EU 38', TRUE, 'good', 1),
(2, NULL, 'harness', 0.38, 'M', TRUE, 'new', 2),
(3, 7, 'helmet', 0.25, 'M/L', FALSE, 'good', 3),
(4, 4, 'belay_device', 0.175, 'one_size', FALSE, 'good', 4),
(5, NULL, 'rope', 3.6, '60 m', FALSE, 'needs_maintenance', 5),
(6, NULL, 'crash_pad', 4.5, '120 x 100 x 12 cm', TRUE, 'good', 6),
(7, NULL, 'chalk_bag', 0.08, 'one_size', TRUE, 'new', 1),
(8, 4, 'climbing_shoes', 0.52, 'EU 42', FALSE, 'good', 2),
(9, NULL, 'harness', 0.42, 'L', TRUE, 'good', 3),
(10, NULL, 'helmet', 0.28, 'L', FALSE, 'needs_maintenance', 4);
