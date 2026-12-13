const express = require('express');
const router = express.Router();
const routesRepo = require('../utils/repository/routes.repository.js');

router.param('routeId', validateRouteId);
router.get('/list', listRoutes);
router.get('/show/:routeId', showRoute);
router.post(['/create', '/update/:routeId'], saveRoute);
router.delete('/delete/:routeId', deleteRoute);
router.use(handleRouteError);


function parseId(value) {
    if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) return null;
    const id = Number(value);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

function validateRoute(body) {
    const area_id = parseId(body?.area_id);
    if (!area_id) return { error: 'Choose a climbing area.' };
    const route = { area_id };
    for (const [field, label, constraint] of [
        ['route_name', 'Name', 80],
        ['difficulty_level', 'Difficulty', 20],
        ['route_type', 'Type', ['boulder', 'route', 'multi_pitch']],
        ['wall_profile', 'Profile', ['slab', 'vertical', 'overhang']],
        ['route_status', 'Status', ['active', 'closed', 'retired']]
    ]) {
        const value = typeof body[field] === 'string' ? body[field].trim() : '';
        if (typeof constraint === 'number') {
            if (!value || [...value].length > constraint) {
                return { error: `${label} must be 1 to ${constraint} characters.` };
            }
        } else if (!constraint.includes(value)) {
            return { error: `Choose a valid ${label.toLowerCase()}.` };
        }
        route[field] = value;
    }
    return { route };
}

function validateRouteId(request, response, next, value) {
    request.routeId = parseId(value);
    if (!request.routeId) return response.status(400).json({ error: 'Invalid route ID.' });
    next();
};

async function listRoutes(request, response) {
    return response.json(await routesRepo.getAllRoutes());
}

async function showRoute(request, response) {
    const route = await routesRepo.getRouteById(request.routeId);
    if (!route) return response.status(404).json({ error: 'Route not found.' });
    response.json(route);
};

async function saveRoute(request, response) {
    const { route, error } = validateRoute(request.body);
    if (error) return response.status(400).json({ error });

    if (request.routeId === undefined) {
        const routeId = await routesRepo.createRoute(route);
        return response.location(`${request.baseUrl}/show/${routeId}`).status(201).json({ routeId });
    }
    const updated = await routesRepo.updateRoute(request.routeId, route);
    if (!updated) return response.status(404).json({ error: 'Route not found.' });
    response.json({ updated });
};

async function deleteRoute(request, response) {
    const deleted = await routesRepo.deleteRoute(request.routeId);
    if (!deleted) return response.status(404).json({ error: 'Route not found.' });
    response.status(204).end();
};

function handleRouteError(error, request, response, next) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        return response.status(409).json({ error: 'This climbing area no longer exists.' });
    }
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return response.status(409).json({ error: 'This route has linked attempts. Retire it to preserve its history.' });
    }
    next(error);
};


module.exports = router;
