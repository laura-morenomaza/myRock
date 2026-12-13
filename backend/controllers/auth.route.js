const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const usersRepo = require('../utils/repository/users.repository.js');

router.post('/signup', signupPostAction);
router.post('/login', loginPostAction);
router.get('/status', statusGetAction);
router.post('/logout', logoutPostAction);


async function signupPostAction(request, response) {
    const { firstName, lastName, email, password, climbingLevel } = request.body ?? {}; // Use an empty object if the body is null or undefined

    // Check that the profile fields contains text
    if ([firstName, lastName, email, climbingLevel].some(
        value => typeof value !== 'string' || value.trim() === ''
    )) {
        return response.status(400).json({ error: 'Fill in all profile fields.' });
    }

    // Check the password
    if (typeof password !== 'string' || password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72) {
        return response.status(400).json({
            error: 'Use at least 8 characters and at most 72 bytes for the password.'
        });
    }

    // Check the email field
    const address = email.trim().toLowerCase();
    const parts = address.split('@');

    if (parts.length !== 2 || !parts[0] || !parts[1].includes('.') ||
        address.includes(' ') || address.length > 120) {
        return response.status(400).json({ error: 'Check the email address.' });
    }

    if (firstName.trim().length > 50 || lastName.trim().length > 50 ||
        climbingLevel.trim().length > 20) {
        return response.status(400).json({ error: 'Check the names and climbing level.' });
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
        return response.status(201).json({ userId });

    // Handle the errors    
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') { // MySQL error code for a duplicate value in a unique field
            return response.status(409).json({ error: 'This email is already registered.' });
        }

        console.error('Sign-up failed:', error.code || error.name);
        return response.status(500).json({ error: 'Could not create the account.' });
    }
};

async function loginPostAction(request, response, next) {
    const { email, password } = request.body ?? {};

    if (typeof email !== 'string' || email.trim() === '' ||
        typeof password !== 'string' || password === '' ||
        Buffer.byteLength(password, 'utf8') > 72) {
        return response.status(400).json({ error: 'Enter your email and password.' });
    }

    const address = email.trim().toLowerCase();
    const credentials = await usersRepo.findCredentialsByEmail(address); // Retrieves the user_id and password_hash for the account

    // bcrypt checks the password
    if (!credentials?.password_hash ||
        !(await bcrypt.compare(password, credentials.password_hash))) {
        return response.status(401).json({ error: 'Incorrect email or password.' });
    }

    // Loads the profile
    const user = await usersRepo.findUserById(credentials.user_id);
    if (!user) {
        return response.status(401).json({ error: 'Incorrect email or password.' });
    }

    // Starts a session and reply
    request.login(user, error => {
        if (error) {
            return next(error);
        }

        return response.json({ user });
    });
};

// Check if there is a user logged-in
function statusGetAction(request, response) {
    response.set('Cache-Control', 'no-store'); // Tell the browser not to save the answer in its cache
    return response.json({ user: request.user ?? null }); // Use the user session if it exists else use null
}

// Tells passport to remove the logged-in user from the session
function logoutPostAction(request, response, next) {
    request.logout(error => {
        if (error) {
            return next(error);
        }

        return response.json({ user: null });
    });
}


module.exports = router;