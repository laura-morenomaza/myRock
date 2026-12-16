const pool = require('../utils/db.include.js');
const profileColumns = 'user_id, first_name, last_name, email, user_role, climbing_level';

module.exports = {
    // Reads user data from the database by user ID
    async findUserById(userId) {
        const [rows] = await pool.execute(
            `SELECT ${profileColumns} FROM User WHERE user_id = ?`,
            [userId]
        );

        return rows[0] ?? null;
    },

    // Reads user credentials (user ID and password hash) from the database by email
    async findCredentialsByEmail(email) {
        const [rows] = await pool.execute(
            'SELECT user_id, password_hash FROM User WHERE email = ?',
            [email]
        );

        return rows[0] ?? null;
    },

    // Inserts a new climber into the database
    async createClimber({ firstName, lastName, email, passwordHash, climbingLevel }) {
        const [result] = await pool.execute(
            `INSERT INTO User
                (first_name, last_name, email, password_hash, user_role, climbing_level, registration_date)
            VALUES (?, ?, ?, ?, 'climber', ?, CURRENT_DATE)`,
            [firstName, lastName, email, passwordHash, climbingLevel]
        );

        return result.insertId;
    },

    async listUsers() {
        const [rows] = await pool.execute(
            `SELECT ${profileColumns} FROM User ORDER BY last_name, first_name, user_id`
        );
        return rows;
    },

    async updateClimber(userId, { firstName, lastName, climbingLevel }) {
        const [result] = await pool.execute(
            `UPDATE User SET first_name = ?, last_name = ?, climbing_level = ?
             WHERE user_id = ? AND user_role = 'climber'`,
            [firstName, lastName, climbingLevel, userId]
        );
        return result.affectedRows;
    },

    async deleteClimber(userId) {
        const [result] = await pool.execute(
            "DELETE FROM User WHERE user_id = ? AND user_role = 'climber'",
            [userId]
        );
        return result.affectedRows;
    }
};
