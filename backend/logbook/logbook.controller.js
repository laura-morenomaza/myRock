const express = require('express');
const router = express.Router();
const logbookService = require('./logbook.service.js');

router.get('/me', requireLogin, attemptListAction);
router.post('/add', requireLogin, attemptAddAction);
router.get('/routes', routeListAction);
router.get('/areas', areaListAction);
router.get('/show/:attemptId', requireLogin, attemptShowAction);
router.delete('/del/:attemptId', requireLogin, attemptDelAction);
router.post('/update/:attemptId', requireLogin, attemptUpdateAction);
router.use(handleError);

async function routeListAction(request, response) {
    response.send(JSON.stringify(await logbookService.listRoutes()));
}

async function areaListAction(request, response) {
    response.send(JSON.stringify(await logbookService.listAreas()));
}

function requireLogin(request, response, next) {
    if (!request.isAuthenticated()) {
        return response.status(401).json({ error: 'Log in to view your logbook.' });
    }

    next();
}

async function attemptListAction(request, response) {
    const attempts = await logbookService.listAttempts(request.user.user_id);
    response.set('Cache-Control', 'no-store');
    return response.json(attempts);
}

async function attemptShowAction(request, response) {
    const attempt = await logbookService.getAttempt(
        request.params.attemptId,
        request.user.user_id
    );

    response.set('Cache-Control', 'no-store');
    return response.json(attempt);
}

async function attemptDelAction(request, response) {
    const rowsDeleted = await logbookService.deleteAttempt(request.params.attemptId);
    response.send(JSON.stringify({ rowsDeleted }));
}

async function attemptDelAction(request, response) {
    const rowsDeleted = await logbookService.deleteAttempt( // Waits for the service to finish
        request.params.attemptId, // Attempt ID from the URL
        request.user.user_id // User ID Passport loaded from the session
    );

    return response.json({ rowsDeleted });
}

async function attemptAddAction(request, response) {
    const attemptId = await logbookService.addAttempt(request.user.user_id, request.body);
    response.send(JSON.stringify({ attemptId }));
}

async function attemptUpdateAction(request, response) {
    try {
        const attemptUpdated = await logbookService.updateAttempt(
            request.params.attemptId,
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
