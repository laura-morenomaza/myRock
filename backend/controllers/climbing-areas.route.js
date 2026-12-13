const express = require('express');
const router = express.Router();
const climbingAreasRepo = require('../utils/repository/climbing-areas.repository.js');

router.get('/list', areaListAction);
router.get('/map', areaMapAction);
router.get('/show/:areaId', areaShowAction);
router.get('/del/:areaId', areaDeleteAction);
router.post('/update/:areaId', areaUpdateAction);
router.post('/create', areaCreateAction);
router.delete('/delete/:areaId', areaDeleteAction);


function isValidAreaId(areaId) {
    return Number.isInteger(areaId) && areaId > 0 && areaId <= 2147483647;
}

function validateArea(body) {
    const area = {};
    for (const [field, label, maxLength] of [
        ['area_name', 'Name', 80],
        ['address', 'Address', 150],
        ['city', 'City', 60],
        ['country', 'Country', 60]
    ]) {
        const value = typeof body?.[field] === 'string' ? body[field].trim() : '';
        if (!value || value.length > maxLength) {
            return { error: `${label} must be 1 to ${maxLength} characters.` };
        }
        area[field] = value;
    }

    if (body.area_type !== 'indoor' && body.area_type !== 'outdoor') {
        return { error: 'Choose indoor gym or outdoor area.' };
    }
    area.area_type = body.area_type;

    for (const [field, label, limit] of [['latitude', 'Latitude', 90], ['longitude', 'Longitude', 180]]) {
        const input = body[field];
        const value = typeof input === 'string' ? input.trim() : input;
        if (value == null || value === '') {
            area[field] = null;
            continue;
        }

        // MySQL can return coordinates as strings.
        let number = value;
        if (typeof value === 'string') {
            const decimalCharacters = '0123456789.-';
            if ([...value].every(character => decimalCharacters.includes(character))) {
                number = Number(value);
            }
        }

        if (!Number.isFinite(number) || number < -limit || number > limit) {
            return { error: `${label} must be between ${-limit} and ${limit}.` };
        }
        area[field] = number;
    }

    const hasLatitude = area.latitude !== null;
    const hasLongitude = area.longitude !== null;
    if (hasLatitude !== hasLongitude) {
        return { error: 'Enter both coordinates or leave both blank.' };
    }

    return { area };
}

async function areaMapAction(request, response) {
    const areas = await climbingAreasRepo.getMapAreas();
    response.send(JSON.stringify(areas));
}

async function areaShowAction(request, response) {
    const areaId = Number(request.params.areaId);
    if (!isValidAreaId(areaId)) {
        return response.status(400).json({ error: 'Invalid area ID' });
    }

    const area = await climbingAreasRepo.getAreaById(areaId);
    if (!area) {
        return response.status(404).json({ error: 'Climbing area not found' });
    }

    response.send(JSON.stringify(area));
}

async function areaCreateAction(request, response) {
    const { area, error } = validateArea(request.body);
    if (error) return response.status(400).json({ error });

    const areaId = await climbingAreasRepo.createArea(area);
    response.location(`${request.baseUrl}/show/${areaId}`).status(201).json({ areaId });
}

async function areaUpdateAction(request, response) {
    const { area, error } = validateArea(request.body);
    if (error) return response.status(400).json({ error });

    // Support the Step04 template convention where id "0" inserts a new record.
    if (request.params.areaId === '0') {
        const areaId = await climbingAreasRepo.createArea(area);
        return response.status(201).json({ areaId, operation: 'INSERT' });
    }

    const areaId = Number(request.params.areaId);
    if (!isValidAreaId(areaId)) {
        return response.status(400).json({ error: 'Invalid area ID' });
    }

    try {
        const updated = await climbingAreasRepo.updateArea(areaId, area);
        if (updated === 0) {
            return response.status(404).json({ error: 'Climbing area not found' });
        }

        response.send(JSON.stringify({ updated, rowsUpdated: updated }));
    } catch (err) {
        if (err.code === 'ER_SIGNAL_EXCEPTION') {
            return response.status(409).json({
                error: 'Reassign equipment before changing this gym to outdoor.'
            });
        }
        throw err;
    }
}

async function areaDeleteAction(request, response) {
    const areaId = Number(request.params.areaId);
    if (!isValidAreaId(areaId)) {
        return response.status(400).json({ error: 'Invalid area ID' });
    }

    try {
        const deleted = await climbingAreasRepo.deleteArea(areaId);
        if (deleted === 0) {
            return response.status(404).json({ error: 'Climbing area not found' });
        }

        if (request.method === 'DELETE') {
            return response.status(204).end();
        }
        return response.send(JSON.stringify({ rowsDeleted: deleted }));
    } catch (err) {
        if (err.code === 'ER_ROW_IS_REFERENCED_2') { // to be checked
            return response.status(409).json({
                error: 'This climbing area cannot be deleted while it has routes or equipment.'
            });
        }
        throw err;
    }
}


async function areaListAction(request, response) {
    const filters = {};
    if (typeof request.query.search === 'string' && request.query.search.trim()) {
        filters.search = request.query.search.trim();
    }
    if (request.query.type === 'indoor' || request.query.type === 'outdoor') {
        filters.area_type = request.query.type;
    }
    const areas = await climbingAreasRepo.getAllAreas(filters);
    response.send(JSON.stringify(areas));
}


module.exports = router;
