const passport = require('passport');
const { findUserById } = require('./repository/users.repository.js');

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

module.exports = { initializeAuthentications };