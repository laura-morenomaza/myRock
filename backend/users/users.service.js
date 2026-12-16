const bcrypt = require('bcrypt');
const usersRepo = require('./users.repository.js');

function isBlank(value) {
    return typeof value !== 'string' || value.trim() === '';
}

function climberDetails(firstName, lastName, climbingLevel) {
    if ([firstName, lastName, climbingLevel].some(isBlank)) {
        throw Object.assign(new Error('Fill in all profile fields.'), { code: 'INVALID_INPUT' });
    }

    const details = {
        firstName: firstName.trim(), lastName: lastName.trim(), climbingLevel: climbingLevel.trim()
    };
    if (details.firstName.length > 50 || details.lastName.length > 50 || details.climbingLevel.length > 20) {
        throw Object.assign(new Error('Check the names and climbing level.'), { code: 'INVALID_INPUT' });
    }
    return details;
}

async function createClimber(profile) {
    const { firstName, lastName, email, password, climbingLevel } = profile ?? {}; // Use an empty object if the body is null or undefined

    // Check that the profile fields contains text
    if ([firstName, lastName, email, climbingLevel].some(isBlank)) {
        throw Object.assign(new Error('Fill in all profile fields.'), { code: 'INVALID_INPUT' });
    }

    // Check the password
    if (typeof password !== 'string' || password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72) {
        throw Object.assign(new Error('Use at least 8 characters and at most 72 bytes for the password.'), { code: 'INVALID_INPUT' });
    }

    // Check the email field
    const address = email.trim().toLowerCase();
    const parts = address.split('@');

    if (parts.length !== 2 || !parts[0] || !parts[1].includes('.') ||
        address.includes(' ') || address.length > 120) {
        throw Object.assign(new Error('Check the email address.'), { code: 'INVALID_INPUT' });
    }

    const details = climberDetails(firstName, lastName, climbingLevel);

    // Hash the password and save the account
    try {
        const passwordHash = await bcrypt.hash(password, 13);
        const userId = await usersRepo.createClimber({
            ...details,
            email: address,
            passwordHash
        });
        return userId;

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') { // MySQL error code for a duplicate value in a unique field
            throw Object.assign(new Error('This email is already registered.'), { code: 'CONFLICT' });
        }

        console.error('Sign-up failed:', error.code || error.name);
        throw Object.assign(new Error('Could not create the account.'), { code: 'SIGNUP_FAILED' });
    }
}

function requireUserId(value) {
    const userId = Number(value);
    if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) {
        throw Object.assign(new Error('Invalid user ID.'), { code: 'INVALID_INPUT' });
    }
    return userId;
}

function climberNotFound() {
    return Object.assign(new Error('Climber account not found.'), { code: 'NOT_FOUND' });
}

async function updateClimber(value, input) {
    const userId = requireUserId(value);
    const { firstName, lastName, climbingLevel } = input ?? {};
    const details = climberDetails(firstName, lastName, climbingLevel);
    if (!await usersRepo.updateClimber(userId, details)) throw climberNotFound();
}

async function deleteClimber(value) {
    const userId = requireUserId(value);
    try {
        if (!await usersRepo.deleteClimber(userId)) throw climberNotFound();
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            throw Object.assign(new Error('This climber has logbook attempts or active equipment loans.'), { code: 'CONFLICT' });
        }
        throw error;
    }
}

module.exports = {
    createClimber, updateClimber, deleteClimber,
    findUserById: userId => usersRepo.findUserById(userId),
    listUsers: () => usersRepo.listUsers()
};
