const equipmentRepo = require('./equipment.repository.js');

const VALID_CONDITIONS = new Set(['new', 'good', 'needs_maintenance']);

function isValidId(id) {
    return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

function validateEquipment(body) {
    const areaId = Number(body?.area_id);
    if (!isValidId(areaId)) {
        return { error: 'Select a valid indoor gym.' };
    }

    let userId = null;
    if (body?.user_id !== null && body?.user_id !== undefined && body?.user_id !== '') {
        userId = Number(body.user_id);
        if (!isValidId(userId)) {
            return { error: 'Invalid borrower user ID.' };
        }
    }

    const equipmentType = typeof body?.equipment_type === 'string' ? body.equipment_type.trim() : '';
    if (!equipmentType || equipmentType.length > 30) {
        return { error: 'Equipment type must be 1 to 30 characters.' };
    }

    const equipmentWeight = Number(body?.equipment_weight);
    if (!Number.isFinite(equipmentWeight) || equipmentWeight <= 0 || equipmentWeight > 999.999) {
        return { error: 'Equipment weight must be a positive number.' };
    }

    const equipmentSize = typeof body?.equipment_size === 'string' ? body.equipment_size.trim() : '';
    if (!equipmentSize || equipmentSize.length > 30) {
        return { error: 'Equipment size must be 1 to 30 characters.' };
    }

    const equipmentCondition = body?.equipment_condition;
    if (!VALID_CONDITIONS.has(equipmentCondition)) {
        return { error: 'Condition must be new, good, or needs_maintenance.' };
    }

    // Enforce database consistency rules:
    // - maintenance items cannot be borrowed and are unavailable
    // - borrowed items are unavailable
    if (equipmentCondition === 'needs_maintenance' && userId !== null) {
        return { error: 'Equipment in maintenance cannot have a borrower.' };
    }

    let availability;
    if (equipmentCondition === 'needs_maintenance' || userId !== null) {
        availability = false;
    } else if (body?.equipment_availability !== undefined) {
        availability = Boolean(body.equipment_availability);
    } else {
        availability = true;
    }

    return {
        item: {
            area_id: areaId,
            user_id: userId,
            equipment_type: equipmentType,
            equipment_weight: equipmentWeight,
            equipment_size: equipmentSize,
            equipment_availability: availability,
            equipment_condition: equipmentCondition
        }
    };
}

function requireId(id, message = 'Invalid equipment ID.') {
    if (!isValidId(id)) throw Object.assign(new Error(message), { code: 'INVALID_INPUT' });
}

function itemValues(input) {
    const { item, error } = validateEquipment(input);
    if (error) throw Object.assign(new Error(error), { code: 'INVALID_INPUT' });
    return item;
}

function translateSaveError(error) {
    if (error.code === 'ER_SIGNAL_EXCEPTION') {
        throw Object.assign(new Error('Equipment must belong to an indoor gym.'), { code: 'INVALID_INPUT' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        throw Object.assign(new Error('Referenced climbing area or user does not exist.'), { code: 'INVALID_INPUT' });
    }
    throw error;
}

async function listEquipment(input = {}, guest = null) {
    const filters = {};
    for (const field of ['area_id', 'user_id']) {
        if (input[field] !== undefined) {
            requireId(input[field], `Invalid ${field} filter.`);
            filters[field] = input[field];
        }
    }
    if (VALID_CONDITIONS.has(input.equipment_condition)) filters.equipment_condition = input.equipment_condition;
    if (typeof input.equipment_availability === 'boolean') filters.equipment_availability = input.equipment_availability;
    
    if (guest) {
        let equipment = guest.equipment;

        for (const field of Object.keys(filters)) {
            equipment = equipment.filter(item => item[field] === filters[field]);
        }

        return equipment;
    }
        
    return equipmentRepo.getAllEquipment(filters);
}

async function getLoans(userId) {
    requireId(userId, 'Invalid user ID.');
    return equipmentRepo.getEquipmentByUser(userId);
}

async function getEquipment(equipmentId, guest = null) {
    requireId(equipmentId);

    const item = guest
        ? guest.equipment.find(item => item.equipment_id === equipmentId)
        : await equipmentRepo.getEquipmentById(equipmentId);

    if (!item) {
        throw Object.assign(new Error('Equipment not found.'), { code: 'NOT_FOUND' });
    }

    return item;
}

async function createEquipment(input) {
    const item = itemValues(input);
    try {
        return await equipmentRepo.createEquipment(item);
    } catch (error) {
        translateSaveError(error);
    }
}

async function updateEquipment(equipmentId, input) {
    const item = itemValues(input);
    requireId(equipmentId);
    try {
        const updated = await equipmentRepo.updateEquipment(equipmentId, item);
        if (updated === 0) throw Object.assign(new Error('Equipment not found.'), { code: 'NOT_FOUND' });
        return updated;
    } catch (error) {
        translateSaveError(error);
    }
}

async function borrowEquipment(equipmentId, userId) {
    requireId(equipmentId);
    requireId(userId, 'A valid user_id is required to borrow equipment.');
    try {
        const borrowed = await equipmentRepo.borrowEquipment(equipmentId, userId);
        if (borrowed === 0) {
            throw Object.assign(new Error('Equipment is not currently available for borrowing.'), { code: 'CONFLICT' });
        }
        return { borrowed, equipment: await equipmentRepo.getEquipmentById(equipmentId) };
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') throw Object.assign(new Error('User does not exist.'), { code: 'INVALID_INPUT' });
        throw error;
    }
}

async function returnEquipment(equipmentId, userId) {
    requireId(equipmentId);
    requireId(userId, 'Invalid user ID.');
    const returned = await equipmentRepo.returnEquipment(equipmentId, userId);
    if (returned === 0) {
        throw Object.assign(new Error('Equipment cannot be returned (not borrowed by this user or in maintenance).'), { code: 'CONFLICT' });
    }
    return { returned, equipment: await equipmentRepo.getEquipmentById(equipmentId) };
}

async function borrowGuestEquipment(guest, equipmentId) {
    const equipment = await getEquipment(equipmentId, guest);

    if (!equipment.equipment_availability || equipment.equipment_condition === 'needs_maintenance') {
        throw Object.assign(new Error('Equipment is unavailable.'), { code: 'CONFLICT' });
    }

    equipment.borrowed_by_guest = true;
    equipment.equipment_availability = false;

    return { borrowed: 1, equipment };
}

async function returnGuestEquipment(guest, equipmentId) {
    const equipment = await getEquipment(equipmentId, guest);

    if (!equipment.borrowed_by_guest) {
        throw Object.assign(new Error('You have no active loan for this item.'), { code: 'CONFLICT' });
    }

    equipment.borrowed_by_guest = false;
    equipment.equipment_availability = true;

    return { returned: 1, equipment };
}

function getGuestLoans(guest) {
    return guest.equipment.filter(item => item.borrowed_by_guest === true);
}

async function markMaintenance(equipmentId) {
    requireId(equipmentId);
    const updated = await equipmentRepo.markMaintenance(equipmentId);
    if (updated === 0) throw Object.assign(new Error('Return borrowed equipment before marking it for maintenance.'), { code: 'CONFLICT' });
    return updated;
}

async function reactivateEquipment(equipmentId) {
    requireId(equipmentId);
    const updated = await equipmentRepo.reactivateEquipment(equipmentId);
    if (updated === 0) throw Object.assign(new Error('Only unborrowed equipment in maintenance can be reactivated.'), { code: 'CONFLICT' });
    return updated;
}

async function deleteEquipment(equipmentId) {
    requireId(equipmentId);
    const deleted = await equipmentRepo.deleteEquipment(equipmentId);
    if (deleted === 0) throw Object.assign(new Error('Equipment not found.'), { code: 'NOT_FOUND' });
    return deleted;
}

module.exports = {
    listEquipment, getLoans, getEquipment, createEquipment, updateEquipment,
    borrowEquipment, returnEquipment, markMaintenance, reactivateEquipment, deleteEquipment,
    borrowGuestEquipment, returnGuestEquipment, getGuestLoans,
    getIndoorGyms: () => equipmentRepo.getIndoorGyms(),
    getBorrowers: () => equipmentRepo.getBorrowers()
};
