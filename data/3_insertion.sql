USE myrock;

INSERT INTO `ClimbingArea` (area_id, area_name, area_type, address, city, country) VALUES
(1, 'Arkose Nation', 'indoor', '35 Rue des Grands Champs', 'Paris', 'France'),
(2, 'Kletterzentrum Thalkirchen', 'indoor', 'Thalkirchner Str. 207', 'Munich', 'Germany'),
(3, 'The Castle Climbing Centre', 'indoor', 'Green Lanes, Stoke Newington', 'London', 'United Kingdom'),
(4, 'Sharma Climbing BCN', 'indoor', 'Carrer del Marroc 206', 'Barcelona', 'Spain'),
(5, 'Climbing Stadium Arco', 'indoor', 'Via Caproni Maini 26', 'Arco', 'Italy'),
(6, 'Kletterhalle Wien', 'indoor', 'Erzherzog-Karl-Strasse 108', 'Vienna', 'Austria'),
(7, 'Fontainebleau Forest', 'outdoor', 'Fontainebleau Forest', 'Fontainebleau', 'France'),
(8, 'Calanques Cliffs', 'outdoor', 'Calanques National Park', 'Marseille', 'France'),
(9, 'Verdon Gorge', 'outdoor', 'Gorges du Verdon', 'La Palud-sur-Verdon', 'France'),
(10, 'Ceuse Cliff', 'outdoor', 'Montagne de Ceuse', 'Sigoyer', 'France');

INSERT INTO `User` (user_id, first_name, last_name, email, climbing_level, registration_date) VALUES
(1, 'Adam', 'Ondra', 'adam.ondra@brnoclimb.cz', '9c', '2023-01-10'),
(2, 'Janja', 'Garnbret', 'janja.g@sloveniaclimb.si', '9a', '2023-01-15'),
(3, 'Stefano', 'Ghisolfi', 'stefano.g@torinoclimb.it', '9b+', '2023-02-01'),
(4, 'Oriane', 'Bertone', 'oriane.b@reunionbloc.fr', '8c', '2023-02-14'),
(5, 'Jakob', 'Schubert', 'jakob.s@innsbruckclimb.at', '9c', '2023-01-20'),
(6, 'Laura', 'Rogora', 'laura.rogora@romaclimb.it', '9a', '2023-03-05'),
(7, 'Shauna', 'Coxsey', 'shauna.c@sheffieldcrag.co.uk', '8b+', '2023-03-20'),
(8, 'Alexander', 'Megos', 'alex.megos@frankenjura.de', '9b+', '2023-01-25'),
(9, 'Matteo', 'Gamba', 'matteo.g@routesmith.it', '7c', '2023-04-10'),
(10, 'Camille', 'Lemoine', 'camille.l@grimpeuse.fr', '6c+', '2023-04-22'),
(11, 'Lukas', 'Gruber', 'lukas.g@alpinesend.at', '5b', '2023-05-15'),
(12, 'Emma', 'Johansson', 'emma.j@nordicboulder.se', '4+', '2023-06-01');

INSERT INTO `Route` (route_id, area_id, route_name, route_type, difficulty_level, wall_profile, route_status) VALUES
(1, 1, 'Fontainebleau Traverse', 'boulder', '7A', 'slab', 'retired'),
(2, 1, 'Bastille Dyno', 'boulder', '6C+', 'overhang', 'active'),
(3, 2, 'Isar Prow', 'route', '8a', 'overhang', 'retired'),
(4, 2, 'Bavarian Crimp', 'route', '6b+', 'vertical', 'active'),
(5, 3, 'Hackney Crack', 'route', '5c', 'vertical', 'active'),
(6, 4, 'Catalan Roof', 'boulder', '8B', 'overhang', 'retired'),
(7, 4, 'Montjuïc Sloper', 'boulder', '7B+', 'slab', 'active'),
(8, 5, 'Garda Edge', 'route', '8c', 'overhang', 'active'),
(9, 6, 'Donau Corner', 'route', '6a', 'slab', 'active'),
(10, 7, 'Cul de Chien Traverse', 'boulder', '6B', 'overhang', 'active'),
(11, 8, 'Sormiou Arête', 'route', '7b', 'vertical', 'active'),
(12, 9, 'Verdon Pillar', 'multi_pitch', '7A+', 'overhang', 'active');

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

INSERT INTO `Equipment` (equipment_id, area_id, user_id, equipment_type, equipment_weight, equipment_size, equipment_availability, equipment_condition) VALUES
(1, 1, NULL, 'climbing_shoes', 0.45, 'EU 38', TRUE, 'good'),
(2, 2, NULL, 'harness', 0.38, 'M', TRUE, 'new'),
(3, 3, 7, 'helmet', 0.25, 'M/L', FALSE, 'good'),
(4, 4, 4, 'belay_device', 0.175, 'one_size', FALSE, 'good'),
(5, 5, NULL, 'rope', 3.6, '60 m', FALSE, 'needs_maintenance'),
(6, 6, NULL, 'crash_pad', 4.5, '120 x 100 x 12 cm', TRUE, 'good'),
(7, 7, NULL, 'chalk_bag', 0.08, 'one_size', TRUE, 'new'),
(8, 8, 4, 'climbing_shoes', 0.52, 'EU 42', FALSE, 'good'),
(9, 9, NULL, 'harness', 0.42, 'L', TRUE, 'good'),
(10, 10, NULL, 'helmet', 0.28, 'L', FALSE, 'needs_maintenance');