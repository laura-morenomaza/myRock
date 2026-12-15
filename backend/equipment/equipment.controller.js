const express = require('express');
const router = express.Router();
const equipmentService = require('./equipment.service.js');

router.get('/list', equipmentListAction);
router.get('/gyms', gymListAction);
router.get('/borrowers', borrowerListAction);
router.get('/loans/:userId', equipmentLoansAction);
router.get('/show/:equipmentId', equipmentShowAction);
router.post('/create', equipmentCreateAction);
router.post('/update/:equipmentId', equipmentUpdateAction);
router.post('/borrow/:equipmentId', equipmentBorrowAction);
router.post('/return/:equipmentId', equipmentReturnAction);
router.post('/maintenance/:equipmentId', equipmentMaintenanceAction);
router.post('/reactivate/:equipmentId', equipmentReactivateAction);
router.get('/del/:equipmentId', equipmentDeleteAction);
router.delete('/delete/:equipmentId', equipmentDeleteAction);
router.use(handleError);

async function equipmentListAction(request, response) {
    const filters = { equipment_condition: request.query.condition };
    if (request.query.area_id) filters.area_id = Number(request.query.area_id);
    if (request.query.user_id) filters.user_id = Number(request.query.user_id);
    if (request.query.available === 'true' || request.query.available === '1') {
        filters.equipment_availability = true;
    } else if (request.query.available === 'false' || request.query.available === '0') {
        filters.equipment_availability = false;
    }
    response.send(JSON.stringify(await equipmentService.listEquipment(filters)));
}

async function gymListAction(request, response) {
    response.send(JSON.stringify(await equipmentService.getIndoorGyms()));
}

async function borrowerListAction(request, response) {
    response.send(JSON.stringify(await equipmentService.getBorrowers()));
}

async function equipmentLoansAction(request, response) {
    response.send(JSON.stringify(await equipmentService.getLoans(Number(request.params.userId))));
}

async function equipmentShowAction(request, response) {
    response.send(JSON.stringify(await equipmentService.getEquipment(Number(request.params.equipmentId))));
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
    const userId = Number(request.user?.user_id ?? request.body?.user_id);
    const result = await equipmentService.borrowEquipment(Number(request.params.equipmentId), userId);
    response.send(JSON.stringify(result));
}

async function equipmentReturnAction(request, response) {
    const rawUserId = request.user?.user_id ?? request.body?.user_id;
    const userId = rawUserId === undefined || rawUserId === null || rawUserId === '' ? null : Number(rawUserId);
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
    const deleted = await equipmentService.deleteEquipment(Number(request.params.equipmentId));
    if (request.method === 'DELETE') return response.status(204).end();
    response.send(JSON.stringify({ rowsDeleted: deleted }));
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
