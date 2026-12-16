const express = require('express');
const router = express.Router();
const areasService = require('./climbing-areas.service.js');
const { requireAdmin } = require('../utils/users.auth.js');

router.get('/list', areaListAction);
router.get('/map', areaMapAction);
router.get('/show/:areaId', areaShowAction);
router.post('/update/:areaId', requireAdmin, areaUpdateAction);
router.post('/create', requireAdmin, areaCreateAction);
router.delete('/delete/:areaId', requireAdmin, areaDeleteAction);
router.use(handleError);

async function areaListAction(request, response) {
    const areas = await areasService.listAreas({ search: request.query.search, area_type: request.query.type });
    response.send(JSON.stringify(areas));
}

async function areaMapAction(request, response) {
    response.send(JSON.stringify(await areasService.getMapAreas()));
}

async function areaShowAction(request, response) {
    response.send(JSON.stringify(await areasService.getArea(Number(request.params.areaId))));
}

async function areaCreateAction(request, response) {
    const areaId = await areasService.createArea(request.body);
    response.location(`${request.baseUrl}/show/${areaId}`).status(201).json({ areaId });
}

async function areaUpdateAction(request, response) {
    // The legacy update endpoint uses ID "0" for creation.
    if (request.params.areaId === '0') {
        const areaId = await areasService.createArea(request.body);
        return response.status(201).json({ areaId, operation: 'INSERT' });
    }
    const updated = await areasService.updateArea(Number(request.params.areaId), request.body);
    response.send(JSON.stringify({ updated, rowsUpdated: updated }));
}

async function areaDeleteAction(request, response) {
    await areasService.deleteArea(Number(request.params.areaId));
    return response.status(204).end();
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
