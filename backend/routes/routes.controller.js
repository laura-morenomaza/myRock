const express = require('express');
const router = express.Router();
const routesService = require('./routes.service.js');
const { requireAdmin } = require('../utils/users.auth.js');

router.get('/list', listRoutes);
router.get('/show/:routeId', showRoute);
router.post(['/create', '/update/:routeId'], requireAdmin, saveRoute);
router.delete('/delete/:routeId', requireAdmin, deleteRoute);
router.use(handleError);

async function listRoutes(request, response) {
    response.json(await routesService.listRoutes());
}

async function showRoute(request, response) {
    response.json(await routesService.getRoute(request.params.routeId));
}

async function saveRoute(request, response) {
    if (request.params.routeId === undefined) {
        const routeId = await routesService.createRoute(request.body);
        return response.location(`${request.baseUrl}/show/${routeId}`).status(201).json({ routeId });
    }
    const updated = await routesService.updateRoute(request.params.routeId, request.body);
    response.json({ updated });
}

async function deleteRoute(request, response) {
    await routesService.deleteRoute(request.params.routeId);
    response.status(204).end();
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
