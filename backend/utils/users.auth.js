const passport = require('passport');
const { findUserById } = require('../users/users.service.js');
const pendingGuestChanges = new Map();

// Save the user ID in the session 
function initializeAuthentications(app) {
    passport.serializeUser((user, done) => {
        done(null, user.user_id);
    });

    // Find to which user the saved ID belongs to.
    passport.deserializeUser(async (userId, done) => {
        try {
            const user = await findUserById(userId);
            done(null, user || false);
        } catch (error) {
            done(error);
        }
    });

    app.use(passport.initialize());
    app.use(passport.session());
}

function requireLogin(request, response, next) {
    if (!request.isAuthenticated()) {
        return response.status(401).json({ error: 'Log in to continue.' });
    }
    return next();
}

function requireAdmin(request, response, next) {
    return requireLogin(request, response, () => {
        if (request.user.user_role !== 'administrator') {
            return response.status(403).json({ error: 'Administrator access is required.' });
        }
        return next();
    });
}

function serializeGuestChanges(request, response, next) {
    if (!request.session.guest) return next();

    const sessionId = request.sessionID;
    const previousChange = pendingGuestChanges.get(sessionId) ?? Promise.resolve();
    let release;
    const currentChange = new Promise(resolve => { release = resolve; });
    pendingGuestChanges.set(sessionId, currentChange);

    function finish() {
        response.removeListener('finish', finish);
        response.removeListener('close', finish);
        if (pendingGuestChanges.get(sessionId) === currentChange) {
            pendingGuestChanges.delete(sessionId);
        }
        release();
    }

    previousChange.then(() => {
        if (response.destroyed) return finish();
        response.once('finish', finish);
        response.once('close', finish);

        // Express loaded the session before this request's turn. Read the latest guest data.
        request.sessionStore.get(sessionId, (error, savedSession) => {
            if (response.destroyed) return;
            if (error) return next(error);
            if (!savedSession?.guest) {
                return response.status(401).json({ error: 'Start a new guest session.' });
            }
            request.session.guest = savedSession.guest;
            next();
        });
    }).catch(next);
}

module.exports = { initializeAuthentications, requireAdmin, requireLogin, serializeGuestChanges };
