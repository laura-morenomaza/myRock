const pool = require('../db.include.js');

// Reads user data from the database by user ID
async function findUserById(userId) {
    const [rows] = await pool.execute(
        'SELECT user_id, first_name, last_name, email, user_role FROM `User` WHERE user_id = ?',
        [userId]
    );

    return rows[0] ?? null;
}

// Reads user credentials (user ID and password hash) from the database by email
async function findCredentialsByEmail(email) {
    const [rows] = await pool.execute(
        'SELECT user_id, password_hash FROM `User` WHERE email = ?',
        [email]
    );

    return rows[0] ?? null;
}

module.exports = { findUserById, findCredentialsByEmail };
