const router = require('express').Router();
const routesRepo = require('../utils/repository/routes.repository.js');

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

router.param('routeId', (request, response, next, value) => {
    request.routeId = parseId(value);
    if (!request.routeId) return response.status(400).json({ error: 'Invalid route ID.' });
    next();
});

router.get('/list', async (request, response) => response.json(await routesRepo.getAllRoutes()));

router.get('/show/:routeId', async (request, response) => {
    const route = await routesRepo.getRouteById(request.routeId);
    if (!route) return response.status(404).json({ error: 'Route not found.' });
    response.json(route);
});

router.post('/create', async (request, response) => {
    const { route, error } = validateRoute(request.body);
    if (error) return response.status(400).json({ error });

    const routeId = await routesRepo.createRoute(route);
    response.location(`${request.baseUrl}/show/${routeId}`).status(201).json({ routeId });
});

router.post('/update/:routeId', async (request, response) => {
    const { route, error } = validateRoute(request.body);
    if (error) return response.status(400).json({ error });

    const updated = await routesRepo.updateRoute(request.routeId, route);
    if (!updated) return response.status(404).json({ error: 'Route not found.' });
    response.json({ updated });
});

router.delete('/delete/:routeId', async (request, response) => {
    const deleted = await routesRepo.deleteRoute(request.routeId);
    if (!deleted) return response.status(404).json({ error: 'Route not found.' });
    response.status(204).end();
});

router.use((error, request, response, next) => {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        return response.status(409).json({ error: 'This climbing area no longer exists.' });
    }
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return response.status(409).json({ error: 'This route has linked attempts. Retire it to preserve its history.' });
    }
    next(error);
});

module.exports = router;
