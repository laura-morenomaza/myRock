const express = require('express');
const router = express.Router();
const logbookService = require('./logbook.service.js');
const { serializeGuestChanges } = require('../utils/users.auth.js');

router.get('/me', requireLogbookSession, attemptListAction);
router.post('/add', requireLogbookSession, serializeGuestChanges, attemptAddAction);
router.get('/routes', routeListAction);
router.get('/areas', areaListAction);
router.get('/show/:attemptId', requireLogbookSession, attemptShowAction);
router.get('/me/summary', requireLogbookSession, logbookSummaryAction);
router.delete('/del/:attemptId', requireLogbookSession, serializeGuestChanges, attemptDelAction);
router.post('/update/:attemptId', requireLogbookSession, serializeGuestChanges, attemptUpdateAction);
router.use(handleError);

async function routeListAction(request, response) {
    response.send(JSON.stringify(await logbookService.listRoutes()));
}

async function areaListAction(request, response) {
    response.send(JSON.stringify(await logbookService.listAreas()));
}

function requireLogbookSession(request, response, next) {
    if (request.session.guest || request.isAuthenticated()) {
        return next();
    }

    return response.status(401).json({ error: 'Log in to view your logbook.' });
}

async function loadCurrentAttempts(request) {
    // For a guest, read the current attepmpts in the session
    const guest = request.session.guest;
    if (guest) return guest.attempts;

    // For a user, load the attempts corresponding to the user ID in MySQL 
    return logbookService.listAttempts(request.user.user_id);
}

async function attemptListAction(request, response) {
    const attempts = await loadCurrentAttempts(request);
    response.set('Cache-Control', 'no-store');
    return response.json(attempts);
}

async function logbookSummaryAction(request, response) {
    const attempts = await loadCurrentAttempts(request);
    const stats = logbookService.calculateStats(attempts);

    response.set('Cache-Control', 'no-store');
    return response.json({ attempts, stats });
}

async function attemptShowAction(request, response) {
    const { attemptId } = request.params;
    const guest = request.session.guest;
    const attempt = guest
        ? logbookService.getGuestAttempt(guest, attemptId)
        : await logbookService.getAttempt(attemptId, request.user.user_id);

    response.set('Cache-Control', 'no-store');
    return response.json(attempt);
}

async function attemptDelAction(request, response) {
    const { attemptId } = request.params;
    const guest = request.session.guest;
    const rowsDeleted = guest
        ? logbookService.deleteGuestAttempt(guest, attemptId)
        : await logbookService.deleteAttempt(attemptId, request.user.user_id);

    return response.json({ rowsDeleted });
}

async function attemptAddAction(request, response) {
    const guest = request.session.guest;
    if (guest) {
        const attemptId = logbookService.addGuestAttempt(guest, request.body);
        return response.json({ attemptId });
    }

    const attemptId = await logbookService.addAttempt(request.user.user_id, request.body);
    return response.send(JSON.stringify({ attemptId }));
}

async function attemptUpdateAction(request, response) {
    const { attemptId } = request.params;
    const guest = request.session.guest;
    if (guest) {
        const attemptUpdated = logbookService.updateGuestAttempt(guest, attemptId, request.body);
        return response.json({ attemptUpdated });
    }

    try {
        const attemptUpdated = await logbookService.updateAttempt(
            attemptId,
            request.user.user_id,
            request.body
        );
        response.send(JSON.stringify({ attemptUpdated }));
    } catch (error) {
        // Preserve the legacy endpoint's response content type.
        if (error.code === 'NOT_FOUND') {
            return response.status(404).send(JSON.stringify({ error: error.message }));
        }
        throw error;
    }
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
