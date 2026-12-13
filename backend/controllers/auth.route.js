const express = require('express');
const bcrypt = require('bcrypt');
const { createClimber } = require('../utils/repository/users.repository.js');

const router = express.Router();

router.post('/signup', async (request, response) => {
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
        const userId = await createClimber({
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
});

module.exports = router;