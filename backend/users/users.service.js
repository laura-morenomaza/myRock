const bcrypt = require('bcrypt');
const usersRepo = require('./users.repository.js');

async function createClimber(profile) {
    const { firstName, lastName, email, password, climbingLevel } = profile ?? {}; // Use an empty object if the body is null or undefined

    // Check that the profile fields contains text
    if ([firstName, lastName, email, climbingLevel].some(
        value => typeof value !== 'string' || value.trim() === ''
    )) {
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

    if (firstName.trim().length > 50 || lastName.trim().length > 50 ||
        climbingLevel.trim().length > 20) {
        throw Object.assign(new Error('Check the names and climbing level.'), { code: 'INVALID_INPUT' });
    }

    // Hash the password and save the account
    try {
        const passwordHash = await bcrypt.hash(password, 13);
        const userId = await usersRepo.createClimber({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: address,
            passwordHash,
            climbingLevel: climbingLevel.trim()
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

module.exports = { createClimber, findUserById: userId => usersRepo.findUserById(userId) };
