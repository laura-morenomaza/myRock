const express = require('express');
const router = express.Router();
const logbookRepo = require('../utils/repository/logbook.repository.js');

router.get('/me', requireLogin, attemptListAction);
router.post('/add', requireLogin, attemptAddAction);
router.get('/routes', routeListAction);
router.get('/areas', areaListAction);
router.get('/show/:attemptId', attemptShowAction);
router.get('/del/:attemptId', attemptDelAction);
router.post('/add', attemptAddAction);
router.post('/update/:attemptId', attemptUpdateAction);


async function routeListAction(request, response) {
    var routes = await logbookRepo.getAllRoutes();
    response.send(JSON.stringify(routes));
}

async function areaListAction(request, response) {
    var areas = await logbookRepo.getAllAreas();
    response.send(JSON.stringify(areas));
}

function requireLogin(request, response, next) {
    if (!request.isAuthenticated()) {
        return response.status(401).json({ error: 'Log in to view your logbook.' });
    }

    next();
}

async function attemptListAction(request, response) {
    const attempts = await logbookRepo.getAttemptByUser(request.user.user_id);
    response.set('Cache-Control', 'no-store');
    return response.json(attempts);
}

async function attemptShowAction(request, response) {
    var oneAttempt = await logbookRepo.getOneAttempt(request.params.attemptId);
    response.send(JSON.stringify(oneAttempt));
}

async function attemptDelAction(request, response) {
    var numRows = await logbookRepo.delOneAttempt(request.params.attemptId);
    let result = { rowsDeleted: numRows };
    response.send(JSON.stringify(result));
}

async function attemptAddAction(request, response) {
    var attemptId = await logbookRepo.addOneAttempt(
        request.user.user_id,
        request.body.route_id,
        request.body.attempt_datetime,
        request.body.result,
        request.body.duration_seconds ?? null,
        request.body.perceived_difficulty ?? null,
        request.body.notes ?? null
    );

    let result = { attemptId: attemptId };
    response.send(JSON.stringify(result));
}

async function attemptUpdateAction(request, response) {
    var oneAttempt = await logbookRepo.getOneAttempt(request.params.attemptId);
    if (oneAttempt === false) {
        response.status(404).send(JSON.stringify({ error: "Attempt not found." }));
        return;
    }
    // Keep optional saved values when an older client sends only the four required fields.
    var values = { ...oneAttempt, ...request.body };
    var attemptUpdated = await logbookRepo.editOneAttempt(
        request.params.attemptId,
        request.body.user_id,
        request.body.route_id,
        request.body.attempt_datetime,
        request.body.result,
        values.duration_seconds,
        values.perceived_difficulty,
        values.notes
    );

    let result = { attemptUpdated: attemptUpdated };
    response.send(JSON.stringify(result));
}




module.exports = router;