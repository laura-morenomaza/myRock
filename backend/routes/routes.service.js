const routesRepo = require('./routes.repository.js');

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

function requireRouteId(value) {
    const id = parseId(value);
    if (!id) throw Object.assign(new Error('Invalid route ID.'), { code: 'INVALID_INPUT' });
    return id;
}

function routeValues(input) {
    const { route, error } = validateRoute(input);
    if (error) throw Object.assign(new Error(error), { code: 'INVALID_INPUT' });
    return route;
}

async function withRouteErrors(operation) {
    try {
        return await operation();
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            throw Object.assign(new Error('This climbing area no longer exists.'), { code: 'CONFLICT' });
        }
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            throw Object.assign(new Error('This route has linked attempts. Retire it to preserve its history.'), { code: 'CONFLICT' });
        }
        throw error;
    }
}

async function getRoute(routeId) {
    const id = requireRouteId(routeId);
    return withRouteErrors(async () => {
        const route = await routesRepo.getRouteById(id);
        if (!route) throw Object.assign(new Error('Route not found.'), { code: 'NOT_FOUND' });
        return route;
    });
}

async function createRoute(input) {
    const route = routeValues(input);
    return withRouteErrors(() => routesRepo.createRoute(route));
}

async function updateRoute(routeId, input) {
    const id = requireRouteId(routeId);
    const route = routeValues(input);
    return withRouteErrors(async () => {
        const updated = await routesRepo.updateRoute(id, route);
        if (!updated) throw Object.assign(new Error('Route not found.'), { code: 'NOT_FOUND' });
        return updated;
    });
}

async function deleteRoute(routeId) {
    const id = requireRouteId(routeId);
    return withRouteErrors(async () => {
        const deleted = await routesRepo.deleteRoute(id);
        if (!deleted) throw Object.assign(new Error('Route not found.'), { code: 'NOT_FOUND' });
        return deleted;
    });
}

module.exports = {
    getRoute, createRoute, updateRoute, deleteRoute,
    listRoutes: () => withRouteErrors(() => routesRepo.getAllRoutes())
};
