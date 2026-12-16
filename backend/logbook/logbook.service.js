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
        throw attemptNotFound();
    }

    return attempt;
}

async function deleteAttempt(attemptId, userId) {
    const rowsDeleted = await logbookRepo.delOneAttempt(attemptId, userId);

    if (rowsDeleted === 0) {
        throw attemptNotFound();
    }

    return rowsDeleted;
}

function attemptNotFound() {
    return Object.assign(new Error('Attempt not found.'), { code: 'NOT_FOUND' });
}

function guestAttemptValues(input = {}, previous = {}) {
    const {
        route_id,
        attempt_datetime,
        result,
        duration_seconds = previous.duration_seconds ?? null,
        perceived_difficulty = previous.perceived_difficulty ?? null,
        notes = previous.notes ?? null
    } = input ?? {};

    const routeId = typeof route_id === 'number' || typeof route_id === 'string' ? Number(route_id) : 0;
    const dateTime = typeof attempt_datetime === 'string' ? attempt_datetime.replace(' ', 'T') : '';
    if (!Number.isSafeInteger(routeId) || routeId < 1 || !Number.isFinite(Date.parse(dateTime)) ||
        !['completed', 'failed'].includes(result)) {
        throw Object.assign(new Error('Choose a route, date and result.'), { code: 'INVALID_INPUT' });
    }
    if ((duration_seconds !== null && (!Number.isInteger(duration_seconds) || duration_seconds < 0)) ||
        (perceived_difficulty !== null && (!Number.isInteger(perceived_difficulty) || perceived_difficulty < 1 || perceived_difficulty > 5)) ||
        (notes !== null && (typeof notes !== 'string' || notes.length > 255))) {
        throw Object.assign(new Error('Check the duration, difficulty and notes.'), { code: 'INVALID_INPUT' });
    }

    return {
        route_id: routeId,
        attempt_datetime: dateTime,
        result,
        duration_seconds,
        perceived_difficulty,
        notes
    };
}

function getGuestAttempt(guest, attemptId) {
    const attempt = guest.attempts.find(item => item.attempt_id === Number(attemptId));
    if (!attempt) throw attemptNotFound();
    return attempt;
}

function nextGuestAttemptId(guest) {
    // Older guest sessions may have seeded attempts and no counter yet.
    return guest.nextAttemptId ?? Math.max(0, ...guest.attempts.map(item => item.attempt_id)) + 1;
}

function addGuestAttempt(guest, input) {
    const values = guestAttemptValues(input);
    const attemptId = nextGuestAttemptId(guest);
    guest.attempts.push({ attempt_id: attemptId, ...values });
    guest.nextAttemptId = attemptId + 1;
    return attemptId;
}

function updateGuestAttempt(guest, attemptId, input) {
    const attempt = getGuestAttempt(guest, attemptId);
    Object.assign(attempt, guestAttemptValues(input, attempt));
    return 1;
}

function deleteGuestAttempt(guest, attemptId) {
    const attempt = getGuestAttempt(guest, attemptId);
    guest.nextAttemptId = nextGuestAttemptId(guest);
    guest.attempts.splice(guest.attempts.indexOf(attempt), 1);
    return 1;
}

function calculateStats(attempts) {
    const totalAttempts = attempts.length;
    const completedAttempts = attempts.filter(attempt => attempt.result === 'completed');
    const completedRoutes = new Set(completedAttempts.map(attempt => attempt.route_id)).size;
    // If the logbook is empty return 0, else compute the percentage
    const successRate = totalAttempts === 0
        ? 0
        : Math.round((completedAttempts.length / totalAttempts) * 100);

    return { totalAttempts, completedRoutes, successRate };
}

module.exports = {
    addAttempt, updateAttempt, getAttempt, deleteAttempt,
    addGuestAttempt, updateGuestAttempt, getGuestAttempt, deleteGuestAttempt,
    calculateStats,
    listRoutes: () => logbookRepo.getAllRoutes(),
    listAreas: () => logbookRepo.getAllAreas(),
    listAttempts: userId => logbookRepo.getAttemptByUser(userId),
};
