USE climbing_gym;

-- Gym
INSERT INTO `Gym` (
    gym_id, gym_name, street_address, city, postal_code, country, phone_number, contact_email
) VALUES
(1,  'Arkose Nation',           '35 Rue des Grands Champs', 'Paris',     '75020',    'France',         '+33-1-43-70-12-34', 'nation@arkose.com'),
(2,  'Kletterzentrum Thalkirchen', 'Thalkirchner Str. 207',  'Munich',    '81371',    'Germany',        '+49-89-7249-990',   'info@kletterzentrum-thalkirchen.de'),
(3,  'The Castle Climbing Centre', 'Green Lanes, Stoke Newington', 'London', 'N4 2HA', 'United Kingdom', '+44-20-8211-7000', 'reception@castle-climbing.co.uk'),
(4,  'Sharma Climbing BCN',     'Carrer del Marroc 206',    'Barcelona', '08019',    'Spain',          '+34-93-633-9171',   'info@sharmaclimbingbcn.com'),
(5,  'Climbing Stadium Arco',   'Via Caproni Maini 26',     'Arco',      '38062',    'Italy',          '+39-0464-516161',   'info@arco-climbing.it'),
(6,  'Kletterhalle Wien',       'Erzherzog-Karl-Straße 108','Vienna',    '1220',     'Austria',        '+43-1-202-4040',    'office@kletterhallewien.at'),
(7,  'Baza Bouldering Hub',     'Krucza 16/22',             'Warsaw',    '00-526',   'Poland',         '+48-22-628-4455',   'kontakt@baza-climb.pl'),
(8,  'Klatreverket Torshov',    'Sandakerveien 24C',        'Oslo',      '0473',     'Norway',         '+47-22-22-88-88',   'post@klatreverket.no'),
(9,  'Boulderhal Sterk',        'Koningin Wilhelminalaan 4', 'Utrecht',  '3527 LD',  'Netherlands',    '+31-30-737-0550',   'info@boulderhalsterk.nl'),
(10, 'Gravical Bouldering',     'Olympiakatu 3',            'Helsinki',  '00140',    'Finland',        '+358-9-622-7711',   'asiakaspalvelu@gravical.fi');

-- User
INSERT INTO `User` (
    user_id, first_name, last_name, date_of_birth, email, phone_number, climbing_level, registration_date, user_role
) VALUES
(1,  'Adam',    'Ondra',       '1993-02-05', 'adam.ondra@brnoclimb.cz',    '+420-533-123-456', '9c',  '2023-01-10', 'climber'),
(2,  'Janja',   'Garnbret',    '1999-03-12', 'janja.g@sloveniaclimb.si',   '+386-1-234-5678',  '9a',  '2023-01-15', 'climber'),
(3,  'Stefano', 'Ghisolfi',    '1993-01-16', 'stefano.g@torinoclimb.it',   '+39-011-555-7890', '9b+', '2023-02-01', 'both'),
(4,  'Oriane',  'Bertone',     '2005-03-24', 'oriane.b@reunionbloc.fr',    '+33-6-12-34-56-78', '8c',  '2023-02-14', 'climber'),
(5,  'Jakob',   'Schubert',    '1990-12-31', 'jakob.s@innsbruckclimb.at',  '+43-512-555-8901', '9c',  '2023-01-20', 'both'),
(6,  'Laura',   'Rogora',      '2001-04-28', 'laura.rogora@romaclimb.it',  '+39-06-698-12345', '9a',  '2023-03-05', 'climber'),
(7,  'Shauna',  'Coxsey',      '1993-01-27', 'shauna.c@sheffieldcrag.co.uk','+44-114-496-0123', '8b+', '2023-03-20', 'climber'),
(8,  'Alexander','Megos',      '1993-08-12', 'alex.megos@frankenjura.de',  '+49-911-555-6789', '9b+', '2023-01-25', 'climber'),
(9,  'Matteo',  'Gamba',       '1989-07-19', 'matteo.g@routesmith.it',     '+39-0464-555-321', '7c',  '2023-04-10', 'route_setter'),
(10, 'Camille', 'Lemoine',     '1996-11-04', 'camille.l@grimpeuse.fr',     '+33-4-72-55-43-21', '6c+', '2023-04-22', 'route_setter'),
(11, 'Lukas',   'Gruber',      '2002-06-18', 'lukas.g@alpinesend.at',      '+43-662-555-4567', '5b',  '2023-05-15', 'climber'),
(12, 'Emma',    'Johansson',   '1998-09-30', 'emma.j@nordicboulder.se',    '+46-8-123-4567',   '4+',  '2023-06-01', 'climber');

-- Route
INSERT INTO `Route` (
    route_id, gym_id, route_name, route_type, difficulty_level, wall_profile, route_color, opening_date, removal_date, route_status
) VALUES
(1,  1,  'Fontainebleau Traverse', 'boulder',     '7A',   'slab',     'Blue',   '2024-01-10', '2024-03-15', 'retired'),
(2,  1,  'Bastille Dyno',          'boulder',     '6C+',  'overhang', 'Red',    '2024-03-01', NULL,         'active'),
(3,  2,  'Isar Prow',              'roped_route', '8a',   'overhang', 'Yellow', '2024-01-15', '2024-04-01', 'retired'),
(4,  2,  'Bavarian Crimp',         'roped_route', '6b+',  'vertical', 'Green',  '2024-02-01', NULL,         'active'),
(5,  3,  'Hackney Crack',          'roped_route', '5c',   'vertical', 'Purple', '2024-02-15', NULL,         'active'),
(6,  4,  'Catalan Roof',           'boulder',     '8B',   'overhang', 'Black',  '2024-01-20', '2024-04-15', 'retired'),
(7,  4,  'Montjuïc Sloper',        'boulder',     '7B+',  'slab',     'Orange', '2024-03-05', NULL,         'active'),
(8,  5,  'Garda Edge',             'roped_route', '8c',   'overhang', 'White',  '2024-01-05', NULL,         'active'),
(9,  6,  'Donau Corner',           'roped_route', '6a',   'slab',     'Grey',   '2024-02-10', NULL,         'active'),
(10, 7,  'Vistula Jump',           'boulder',     '6B',   'overhang', 'Pink',   '2024-03-01', NULL,         'active'),
(11, 8,  'Fjord Arête',            'roped_route', '7b',   'vertical', 'Blue',   '2024-02-20', NULL,         'active'),
(12, 9,  'Windmill Compression',   'boulder',     '7A+',  'overhang', 'Black',  '2024-03-10', NULL,         'active');

-- ClimbingAttempt
INSERT INTO `ClimbingAttempt` (
    attempt_id, user_id, route_id, attempt_datetime, result, duration_seconds, perceived_difficulty, notes
) VALUES
(1,  4,  1,  '2024-01-15 11:20:00', 'completed', 40,   3, 'Flashed the technical slab sequence.'),
(2,  10, 1,  '2024-02-02 15:45:00', 'completed', 55,   4, 'Tested setters beta; holds needed fresh chalk.'),
(3,  12, 1,  '2024-02-28 17:10:00', 'failed',    80,   5, 'Slipped off the volume smear.'),
(4,  4,  2,  '2024-03-03 14:00:00', 'completed', 35,   2, 'Very dynamic jump, secure right heel.'),
(5,  8,  3,  '2024-02-01 10:30:00', 'completed', 195,  4, 'Powerful endurance through the central roof.'),
(6,  1,  3,  '2024-03-10 16:15:00', 'completed', 160,  3, 'Onsight attempt, great flow on the crimps.'),
(7,  11, 4,  '2024-02-15 13:45:00', 'completed', 210,  3, 'Steady rhythm on the vertical wall.'),
(8,  7,  5,  '2024-03-01 18:00:00', 'completed', 110,  2, 'Smooth jam technique throughout.'),
(9,  3,  6,  '2024-02-10 12:30:00', 'completed', 45,   4, 'Hard compression move before top out.'),
(10, 2,  6,  '2024-03-14 16:20:00', 'completed', 38,   3, 'Aggressive heel-hook unlocked the sequence.'),
(11, 6,  7,  '2024-03-12 11:00:00', 'completed', 65,   3, 'Delicate balance on greasy slopers.'),
(12, 5,  8,  '2024-02-25 15:00:00', 'completed', 280,  5, 'Crux mantle required full effort.'),
(13, 9,  8,  '2024-03-20 17:30:00', 'failed',    210,  5, 'Pumped out at the fourth quickdraw.'),
(14, 12, 9,  '2024-02-22 14:10:00', 'completed', 130,  2, 'Clean ascent, straightforward foot placements.');