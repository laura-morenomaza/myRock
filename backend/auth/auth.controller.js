const express = require('express');
const router = express.Router();
const usersService = require('../users/users.service.js');
const authService = require('./auth.service.js');

router.post('/signup', signupPostAction);
router.post('/login', loginPostAction);
router.get('/status', statusGetAction);
router.post('/logout', logoutPostAction);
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
    response.json({ user: request.user ?? null });
}

function logoutPostAction(request, response, next) {
    request.logout(error => {
        if (error) return next(error);
        response.json({ user: null });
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
