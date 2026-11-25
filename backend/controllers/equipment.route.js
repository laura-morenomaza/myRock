const express = require('express');
const router = express.Router();
const equipmentRepo = require('../utils/repository/equipment.repository.js');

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

router.get('/list', async (request, response) => {
    const filters = {};
    if (request.query.area_id) {
        const areaId = Number(request.query.area_id);
        if (!isValidId(areaId)) return response.status(400).json({ error: 'Invalid area_id filter.' });
        filters.area_id = areaId;
    }
    if (request.query.user_id) {
        const userId = Number(request.query.user_id);
        if (!isValidId(userId)) return response.status(400).json({ error: 'Invalid user_id filter.' });
        filters.user_id = userId;
    }
    if (VALID_CONDITIONS.has(request.query.condition)) {
        filters.equipment_condition = request.query.condition;
    }
    if (request.query.available === 'true' || request.query.available === '1') {
        filters.equipment_availability = true;
    } else if (request.query.available === 'false' || request.query.available === '0') {
        filters.equipment_availability = false;
    }

    const items = await equipmentRepo.getAllEquipment(filters);
    response.json(items);
});

router.get('/gyms', async (request, response) => {
    const gyms = await equipmentRepo.getIndoorGyms();
    response.json(gyms);
});

router.get('/borrowers', async (request, response) => {
    const borrowers = await equipmentRepo.getBorrowers();
    response.json(borrowers);
});

router.get('/loans/:userId', async (request, response) => {
    const userId = Number(request.params.userId);
    if (!isValidId(userId)) {
        return response.status(400).json({ error: 'Invalid user ID.' });
    }
    const items = await equipmentRepo.getEquipmentByUser(userId);
    response.json(items);
});

router.get('/show/:equipmentId', async (request, response) => {
    const equipmentId = Number(request.params.equipmentId);
    if (!isValidId(equipmentId)) {
        return response.status(400).json({ error: 'Invalid equipment ID.' });
    }

    const item = await equipmentRepo.getEquipmentById(equipmentId);
    if (!item) {
        return response.status(404).json({ error: 'Equipment not found.' });
    }

    response.json(item);
});

router.post('/create', async (request, response) => {
    const { item, error } = validateEquipment(request.body);
    if (error) return response.status(400).json({ error });

    try {
        const equipmentId = await equipmentRepo.createEquipment(item);
        response.location(`/equipment/show/${equipmentId}`).status(201).json({ equipmentId });
    } catch (err) {
        if (err.code === 'ER_SIGNAL_EXCEPTION') {
            return response.status(400).json({ error: 'Equipment must belong to an indoor gym.' });
        }
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
            return response.status(400).json({ error: 'Referenced climbing area or user does not exist.' });
        }
        throw err;
    }
});

router.post('/update/:equipmentId', async (request, response) => {
    const { item, error } = validateEquipment(request.body);
    if (error) return response.status(400).json({ error });

    try {
        if (request.params.equipmentId === '0') {
            const equipmentId = await equipmentRepo.createEquipment(item);
            return response.status(201).json({ equipmentId, operation: 'INSERT' });
        }

        const equipmentId = Number(request.params.equipmentId);
        if (!isValidId(equipmentId)) {
            return response.status(400).json({ error: 'Invalid equipment ID.' });
        }

        const updated = await equipmentRepo.updateEquipment(equipmentId, item);
        if (updated === 0) {
            return response.status(404).json({ error: 'Equipment not found.' });
        }

        response.json({ updated, rowsUpdated: updated });
    } catch (err) {
        if (err.code === 'ER_SIGNAL_EXCEPTION') {
            return response.status(400).json({ error: 'Equipment must belong to an indoor gym.' });
        }
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
            return response.status(400).json({ error: 'Referenced climbing area or user does not exist.' });
        }
        throw err;
    }
});

router.post('/borrow/:equipmentId', async (request, response) => {
    const equipmentId = Number(request.params.equipmentId);
    const userId = Number(request.user?.user_id ?? request.body?.user_id);

    if (!isValidId(equipmentId)) return response.status(400).json({ error: 'Invalid equipment ID.' });
    if (!isValidId(userId)) return response.status(400).json({ error: 'A valid user_id is required to borrow equipment.' });

    try {
        const borrowed = await equipmentRepo.borrowEquipment(equipmentId, userId);
        if (borrowed === 0) {
            return response.status(409).json({ error: 'Equipment is not currently available for borrowing.' });
        }
        const updatedItem = await equipmentRepo.getEquipmentById(equipmentId);
        response.json({ borrowed, equipment: updatedItem });
    } catch (err) {
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
            return response.status(400).json({ error: 'User does not exist.' });
        }
        throw err;
    }
});

router.post('/return/:equipmentId', async (request, response) => {
    const equipmentId = Number(request.params.equipmentId);
    if (!isValidId(equipmentId)) return response.status(400).json({ error: 'Invalid equipment ID.' });

    const rawUserId = request.user?.user_id ?? request.body?.user_id;
    let userId = null;
    if (rawUserId !== undefined && rawUserId !== null && rawUserId !== '') {
        userId = Number(rawUserId);
        if (!isValidId(userId)) return response.status(400).json({ error: 'Invalid user ID.' });
    }

    const returned = await equipmentRepo.returnEquipment(equipmentId, userId);
    if (returned === 0) {
        return response.status(409).json({ error: 'Equipment cannot be returned (not borrowed by this user or in maintenance).' });
    }
    const updatedItem = await equipmentRepo.getEquipmentById(equipmentId);
    response.json({ returned, equipment: updatedItem });
});

router.post('/maintenance/:equipmentId', async (request, response) => {
    const equipmentId = Number(request.params.equipmentId);
    if (!isValidId(equipmentId)) return response.status(400).json({ error: 'Invalid equipment ID.' });

    const updated = await equipmentRepo.markMaintenance(equipmentId);
    if (updated === 0) {
        return response.status(409).json({ error: 'Return borrowed equipment before marking it for maintenance.' });
    }
    response.json({ updated });
});

router.post('/reactivate/:equipmentId', async (request, response) => {
    const equipmentId = Number(request.params.equipmentId);
    if (!isValidId(equipmentId)) return response.status(400).json({ error: 'Invalid equipment ID.' });

    const updated = await equipmentRepo.reactivateEquipment(equipmentId);
    if (updated === 0) {
        return response.status(409).json({ error: 'Only unborrowed equipment in maintenance can be reactivated.' });
    }
    response.json({ updated });
});

async function equipmentDeleteAction(request, response) {
    const equipmentId = Number(request.params.equipmentId);
    if (!isValidId(equipmentId)) {
        return response.status(400).json({ error: 'Invalid equipment ID.' });
    }

    const deleted = await equipmentRepo.deleteEquipment(equipmentId);
    if (deleted === 0) {
        return response.status(404).json({ error: 'Equipment not found.' });
    }

    if (request.method === 'DELETE') {
        return response.status(204).end();
    }
    return response.json({ rowsDeleted: deleted });
}

router.delete('/delete/:equipmentId', equipmentDeleteAction);
router.get('/del/:equipmentId', equipmentDeleteAction);

module.exports = router;
