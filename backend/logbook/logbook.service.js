const logbookRepo = require('./logbook.repository.js');

async function addAttempt(userId, input) {
    return logbookRepo.addOneAttempt(
        userId, input.route_id, input.attempt_datetime, input.result,
        input.duration_seconds ?? null, input.perceived_difficulty ?? null, input.notes ?? null
    );
}

async function updateAttempt(attemptId, userId, input) {
    const attempt = await getAttempt(attemptId, userId);
    const values = { ...attempt, ...input };

    return logbookRepo.editOneAttempt(
        attemptId, userId, input.route_id, input.attempt_datetime,
        input.result, values.duration_seconds, values.perceived_difficulty,
        values.notes
    );
}

async function getAttempt(attemptId, userId) {
    const attempt = await logbookRepo.getOneAttempt(attemptId);

    if (!attempt || attempt.user_id !== userId) {
        const error = new Error('Attempt not found.');
        error.code = 'NOT_FOUND';
        throw error;
    }

    return attempt;
}

async function deleteAttempt(attemptId, userId) {
    const rowsDeleted = await logbookRepo.delOneAttempt(attemptId, userId);

    if (rowsDeleted === 0) {
        const error = new Error('Attempt not found.');
        error.code = 'NOT_FOUND';
        throw error;
    }

    return rowsDeleted;
}

module.exports = {
    addAttempt, updateAttempt, getAttempt, deleteAttempt,
    listRoutes: () => logbookRepo.getAllRoutes(),
    listAreas: () => logbookRepo.getAllAreas(),
    listAttempts: userId => logbookRepo.getAttemptByUser(userId),
};
