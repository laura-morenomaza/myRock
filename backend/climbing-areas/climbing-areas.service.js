const climbingAreasRepo = require('./climbing-areas.repository.js');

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

function requireAreaId(areaId) {
    if (!isValidAreaId(areaId)) throw Object.assign(new Error('Invalid area ID'), { code: 'INVALID_INPUT' });
}

function areaValues(input) {
    const { area, error } = validateArea(input);
    if (error) throw Object.assign(new Error(error), { code: 'INVALID_INPUT' });
    return area;
}

async function listAreas({ search, area_type } = {}) {
    const filters = {};
    if (typeof search === 'string' && search.trim()) filters.search = search.trim();
    if (area_type === 'indoor' || area_type === 'outdoor') filters.area_type = area_type;
    return climbingAreasRepo.getAllAreas(filters);
}

async function getArea(areaId) {
    requireAreaId(areaId);
    const area = await climbingAreasRepo.getAreaById(areaId);
    if (!area) throw Object.assign(new Error('Climbing area not found'), { code: 'NOT_FOUND' });
    return area;
}

async function createArea(input) {
    return climbingAreasRepo.createArea(areaValues(input));
}

async function updateArea(areaId, input) {
    const area = areaValues(input);
    requireAreaId(areaId);
    try {
        const updated = await climbingAreasRepo.updateArea(areaId, area);
        if (updated === 0) throw Object.assign(new Error('Climbing area not found'), { code: 'NOT_FOUND' });
        return updated;
    } catch (error) {
        if (error.code === 'ER_SIGNAL_EXCEPTION') {
            throw Object.assign(new Error('Reassign equipment before changing this gym to outdoor.'), { code: 'CONFLICT' });
        }
        throw error;
    }
}

async function deleteArea(areaId) {
    requireAreaId(areaId);
    try {
        const deleted = await climbingAreasRepo.deleteArea(areaId);
        if (deleted === 0) throw Object.assign(new Error('Climbing area not found'), { code: 'NOT_FOUND' });
        return deleted;
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            throw Object.assign(new Error('This climbing area cannot be deleted while it has routes or equipment.'), { code: 'CONFLICT' });
        }
        throw error;
    }
}

module.exports = {
    listAreas, getArea, createArea, updateArea, deleteArea,
    getMapAreas: () => climbingAreasRepo.getMapAreas()
};
