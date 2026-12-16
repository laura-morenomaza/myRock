const express = require('express');
const router = express.Router();
const usersService = require('../users/users.service.js');
const authService = require('./auth.service.js');
const { serializeGuestChanges } = require('../utils/users.auth.js');

router.post('/signup', signupPostAction);
router.post('/login', serializeGuestChanges, loginPostAction);
router.get('/status', statusGetAction);
router.post('/logout', serializeGuestChanges, logoutPostAction);
router.post('/guest', serializeGuestChanges, guestPostAction);
router.use(handleError);

async function signupPostAction(request, response) {
    const userId = await usersService.createClimber(request.body);
    response.status(201).json({ userId });
}

async function loginPostAction(request, response, next) {
    const user = await authService.authenticate(request.body);
    request.login(user, error => {
        if (error) return next(error);
        response.json({ user });
    });
}

function statusGetAction(request, response) {
    response.set('Cache-Control', 'no-store');

    const status = { user: request.user ?? null };

    if (request.session.guest) {
        status.guest = request.session.guest;
    }

    return response.json(status);
}

function logoutPostAction(request, response, next) {
    const { path, domain, httpOnly, secure, sameSite } = request.session.cookie;

    // Ends the Passport login
    request.logout(error => {
        if (error) return next(error);

        // Removes the serverside session
        request.session.destroy(error => {
            if (error) return next(error);

            // Removes the clientside session
            response.clearCookie('connect.sid', {
                path, domain, httpOnly, secure, sameSite
            });
            return response.json({ user: null });
        });
    });
}

// Generate a demo Logbook and Equipment inventory, put them in a new guest session, and tell the browser the session is ready
async function guestPostAction(request, response, next) {
    // Check whether the browser is signed in to a regular account 
    if (request.isAuthenticated()) {
        return response.status(409).json({
            error: 'Log out before starting a guest session.'
        });
    }

    // Generate the demo data
    const guestData = await authService.createGuestData();

    // Create a session and put the data inside it
    request.session.regenerate(error => {
        if (error) return next(error);

        request.session.guest = guestData;

        // Tell the browser the session is ready
        return response.status(201).json({
            user: null, // No registered account signed in
            guest: request.session.guest // Gives Vue the guest data created
        });
    });
}

function handleError(error, request, response, next) {
    const statuses = {
        INVALID_INPUT: 400,
        INVALID_CREDENTIALS: 401,
        NOT_FOUND: 404,
        CONFLICT: 409,
        SIGNUP_FAILED: 500
    };
    const status = statuses[error.code];
    if (!status) return next(error);
    response.status(status).json({ error: error.message });
}

module.exports = router;
