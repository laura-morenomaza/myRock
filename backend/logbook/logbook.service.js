const logbookRepo = require('./logbook.repository.js');

async function addAttempt(userId, input) {
    return logbookRepo.addOneAttempt(
        userId, input.route_id, input.attempt_datetime, input.result,
        input.duration_seconds ?? null, input.perceived_difficulty ?? null, input.notes ?? null
    );
}

async function updateAttempt(attemptId, input) {
    const attempt = await logbookRepo.getOneAttempt(attemptId);
    if (attempt === false) throw Object.assign(new Error('Attempt not found.'), { code: 'NOT_FOUND' });
    // Older clients omit optional fields; keep their saved values.
    const values = { ...attempt, ...input };
    return logbookRepo.editOneAttempt(
        attemptId, input.user_id, input.route_id, input.attempt_datetime, input.result,
        values.duration_seconds, values.perceived_difficulty, values.notes
    );
}

module.exports = {
    addAttempt, updateAttempt,
    listRoutes: () => logbookRepo.getAllRoutes(),
    listAreas: () => logbookRepo.getAllAreas(),
    listAttempts: userId => logbookRepo.getAttemptByUser(userId),
    getAttempt: attemptId => logbookRepo.getOneAttempt(attemptId),
    deleteAttempt: attemptId => logbookRepo.delOneAttempt(attemptId)
};
