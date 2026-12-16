const express = require('express');
const router = express.Router();
const usersService = require('./users.service.js');
const { requireAdmin } = require('../utils/users.auth.js');

router.use(requireAdmin);
router.get('/list', userListAction);
router.post('/update/:userId', userUpdateAction);
router.delete('/delete/:userId', userDeleteAction);
router.use(handleError);

async function userListAction(request, response) {
    response.set('Cache-Control', 'no-store');
    return response.json(await usersService.listUsers());
}

async function userUpdateAction(request, response) {
    await usersService.updateClimber(request.params.userId, request.body);
    return response.status(204).end();
}

async function userDeleteAction(request, response) {
    await usersService.deleteClimber(request.params.userId);
    return response.status(204).end();
}

function handleError(error, request, response, next) {
    const status = { INVALID_INPUT: 400, NOT_FOUND: 404, CONFLICT: 409 }[error.code];
    if (!status) return next(error);
    return response.status(status).json({ error: error.message });
}

module.exports = router;
