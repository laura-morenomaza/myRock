const express = require('express');
const router = express.Router();
const equipmentService = require('./equipment.service.js');
const { requireAdmin, requireLogin } = require('../utils/users.auth.js');

router.get('/list', equipmentListAction);
router.get('/gyms', gymListAction);
router.get('/borrowers', requireAdmin, borrowerListAction);
router.get('/loans/me', requireLogin, ownEquipmentLoansAction);
router.get('/loans/:userId', requireLogin, equipmentLoansAction);
router.get('/show/:equipmentId', equipmentShowAction);
router.post('/create', requireAdmin, equipmentCreateAction);
router.post('/update/:equipmentId', requireAdmin, equipmentUpdateAction);
router.post('/borrow/:equipmentId', requireLogin, equipmentBorrowAction);
router.post('/return/:equipmentId', requireLogin, equipmentReturnAction);
router.post('/maintenance/:equipmentId', requireAdmin, equipmentMaintenanceAction);
router.post('/reactivate/:equipmentId', requireAdmin, equipmentReactivateAction);
router.delete('/delete/:equipmentId', requireAdmin, equipmentDeleteAction);
router.use(handleError);

async function equipmentListAction(request, response) {
    const filters = { equipment_condition: request.query.condition };
    if (request.query.area_id) filters.area_id = Number(request.query.area_id);
    if (request.query.user_id) {
        const userId = Number(request.query.user_id);
        if (!canViewBorrower(request.user, userId)) {
            return response.status(request.user ? 403 : 401).json({ error: 'You can only view your own loans.' });
        }
        filters.user_id = userId;
    }
    if (request.query.available === 'true' || request.query.available === '1') {
        filters.equipment_availability = true;
    } else if (request.query.available === 'false' || request.query.available === '0') {
        filters.equipment_availability = false;
    }
    const inventory = await equipmentService.listEquipment(filters);
    response.set('Cache-Control', 'no-store');
    return response.json(inventory.map(item => equipmentForViewer(item, request.user)));
}

function canViewBorrower(user, borrowerId) {
    return Boolean(user && (user.user_role === 'administrator' || user.user_id === borrowerId));
}

function equipmentForViewer(item, user) {
    if (canViewBorrower(user, item.user_id)) return item;
    return { ...item, user_id: null, current_borrower: null };
}

async function gymListAction(request, response) {
    response.send(JSON.stringify(await equipmentService.getIndoorGyms()));
}

async function borrowerListAction(request, response) {
    response.set('Cache-Control', 'no-store');
    return response.json(await equipmentService.getBorrowers());
}

async function ownEquipmentLoansAction(request, response) {
    response.set('Cache-Control', 'no-store');
    return response.json(await equipmentService.getLoans(request.user.user_id));
}

async function equipmentLoansAction(request, response) {
    const userId = Number(request.params.userId);
    if (!canViewBorrower(request.user, userId)) {
        return response.status(403).json({ error: 'You can only view your own loans.' });
    }
    response.set('Cache-Control', 'no-store');
    return response.json(await equipmentService.getLoans(userId));
}

async function equipmentShowAction(request, response) {
    const equipment = await equipmentService.getEquipment(Number(request.params.equipmentId));
    response.set('Cache-Control', 'no-store');
    return response.json(equipmentForViewer(equipment, request.user));
}

async function equipmentCreateAction(request, response) {
    const equipmentId = await equipmentService.createEquipment(request.body);
    response.location(`${request.baseUrl}/show/${equipmentId}`).status(201).json({ equipmentId });
}

async function equipmentUpdateAction(request, response) {
    if (request.params.equipmentId === '0') {
        const equipmentId = await equipmentService.createEquipment(request.body);
        return response.status(201).json({ equipmentId, rowsUpdated: 1, operation: 'INSERT' });
    }
    const updated = await equipmentService.updateEquipment(Number(request.params.equipmentId), request.body);
    response.send(JSON.stringify({ updated, rowsUpdated: updated }));
}

async function equipmentBorrowAction(request, response) {
    const userId = request.user.user_id;
    const result = await equipmentService.borrowEquipment(Number(request.params.equipmentId), userId);
    response.send(JSON.stringify(result));
}

async function equipmentReturnAction(request, response) {
    const userId = request.user.user_id;
    const result = await equipmentService.returnEquipment(Number(request.params.equipmentId), userId);
    response.send(JSON.stringify(result));
}

async function equipmentMaintenanceAction(request, response) {
    const updated = await equipmentService.markMaintenance(Number(request.params.equipmentId));
    response.send(JSON.stringify({ updated }));
}

async function equipmentReactivateAction(request, response) {
    const updated = await equipmentService.reactivateEquipment(Number(request.params.equipmentId));
    response.send(JSON.stringify({ updated }));
}

async function equipmentDeleteAction(request, response) {
    await equipmentService.deleteEquipment(Number(request.params.equipmentId));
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
