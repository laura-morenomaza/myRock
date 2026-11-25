const express = require('express');
const router = express.Router();
const climbingAreasRepo = require('../utils/repository/climbing-areas.repository.js');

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
        const value = body[field];
        if (value == null || (typeof value === 'string' && value.trim() === '')) {
            area[field] = null;
            continue;
        }

        // MySQL returns DECIMAL coordinates as strings when loading an existing area.
        const number = typeof value === 'number' ||
            (typeof value === 'string' && /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()))
            ? Number(value) : NaN;
        if (!Number.isFinite(number) || Math.abs(number) > limit) {
            return { error: `${label} must be between ${-limit} and ${limit}.` };
        }
        area[field] = number;
    }

    if ((area.latitude === null) !== (area.longitude === null)) {
        return { error: 'Enter both coordinates or leave both blank.' };
    }

    return { area };
}

router.get('/list', areaListAction);
router.get('/show/:areaId', async (request, response) => {
    const areaId = Number(request.params.areaId);
    if (!isValidAreaId(areaId)) {
        return response.status(400).json({ error: "Invalid area ID" });
    }

    const area = await climbingAreasRepo.getAreaById(areaId);
    if (!area) {
        return response.status(404).json({ error: "Climbing area not found" });
    }

    response.json(area);
});

router.post('/create', async (request, response) => {
    const { area, error } = validateArea(request.body);
    if (error) return response.status(400).json({ error });

    const areaId = await climbingAreasRepo.createArea(area);
    response.location(`${request.baseUrl}/show/${areaId}`).status(201).json({ areaId });
});

router.post('/update/:areaId', async (request, response) => {
    const areaId = Number(request.params.areaId);
    if (!isValidAreaId(areaId)) {
        return response.status(400).json({ error: "Invalid area ID" });
    }

    const { area, error } = validateArea(request.body);
    if (error) return response.status(400).json({ error });

    try {
        const updated = await climbingAreasRepo.updateArea(areaId, area);
        if (updated === 0) {
            return response.status(404).json({ error: "Climbing area not found" });
        }

        response.json({ updated });
    } catch (error) {
        if (error.code === 'ER_SIGNAL_EXCEPTION') {
            return response.status(409).json({
                error: 'Reassign equipment before changing this gym to outdoor.'
            });
        }
        throw error;
    }
});

router.delete('/delete/:areaId', async (request, response) => {
    const areaId = Number(request.params.areaId);
    if (!isValidAreaId(areaId)) {
        return response.status(400).json({ error: "Invalid area ID" });
    }

    try {
        const deleted = await climbingAreasRepo.deleteArea(areaId);
        if (deleted === 0) {
            return response.status(404).json({ error: "Climbing area not found" });
        }

        response.status(204).end();
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return response.status(409).json({
                error: "This climbing area cannot be deleted while it has routes or equipment."
            });
        }
        throw error;
    }
});

async function areaListAction(request, response) {
    const areas = await climbingAreasRepo.getAllAreas();
    response.json(areas);
}

module.exports = router;
