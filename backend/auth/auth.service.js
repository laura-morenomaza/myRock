const bcrypt = require('bcrypt');
const usersRepo = require('../users/users.repository.js');
const usersService = require('../users/users.service.js');
const { randomInt } = require('node:crypto');
const logbookService = require('../logbook/logbook.service.js');
const equipmentService = require('../equipment/equipment.service.js');

async function authenticate(input) {
    const { email, password } = input ?? {};

    if (typeof email !== 'string' || email.trim() === '' ||
        typeof password !== 'string' || password === '' ||
        Buffer.byteLength(password, 'utf8') > 72) {
        throw Object.assign(new Error('Enter your email and password.'), { code: 'INVALID_INPUT' });
    }

    const address = email.trim().toLowerCase();
    const credentials = await usersRepo.findCredentialsByEmail(address); // Retrieves the user_id and password_hash for the account

    // bcrypt checks the password
    if (!credentials?.password_hash ||
        !(await bcrypt.compare(password, credentials.password_hash))) {
        throw Object.assign(new Error('Incorrect email or password.'), { code: 'INVALID_CREDENTIALS' });
    }

    // Loads the profile
    const user = await usersService.findUserById(credentials.user_id);
    if (!user) {
        throw Object.assign(new Error('Incorrect email or password.'), { code: 'INVALID_CREDENTIALS' });
    }

    return user;
}

async function createGuestData() {
    // Loads the routes and the gyms
    const [routes, gyms] = await Promise.all([
        logbookService.listRoutes(),
        equipmentService.getIndoorGyms()
    ]);

    const equipmentTypes = [
        { equipment_type: 'helmet', equipment_size: 'M', equipment_weight: 0.3 },
        { equipment_type: 'harness', equipment_size: 'L', equipment_weight: 0.4 },
        { equipment_type: 'climbing_shoes', equipment_size: 'EU 39', equipment_weight: 0.5 }
    ];

    return {
        // Records the moment the guest starts their demo session
        startedAt: new Date().toISOString(),

        // Create four attempts
        attempts: Array.from({ length: routes.length ? 4 : 0 }, (_, index) => ({
            attempt_id: index + 1,
            route_id: routes[randomInt(routes.length)].route_id,
            attempt_datetime: new Date(Date.now() - index * 86400000).toISOString(),
            result: randomInt(2) === 0 ? 'completed' : 'failed',
            duration_seconds: randomInt(20, 121),
            perceived_difficulty: randomInt(1, 6),
            notes: 'Guest demo attempt'
        })),

        // Create six equipment items
        equipment: Array.from({ length: gyms.length ? 6 : 0 }, (_, index) => ({
            ...equipmentTypes[randomInt(equipmentTypes.length)],
            equipment_id: index + 1,
            area_id: gyms[randomInt(gyms.length)].area_id,
            user_id: null,
            equipment_condition: 'good',
            equipment_availability: true
        }))
    };
}

module.exports = { authenticate, createGuestData };
