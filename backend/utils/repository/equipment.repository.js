const pool = require('../db.include.js');

function equipmentValues({
    area_id,
    user_id,
    equipment_type,
    equipment_weight,
    equipment_size,
    equipment_availability,
    equipment_condition
}) {
    return [
        area_id,
        user_id,
        equipment_type,
        equipment_weight,
        equipment_size,
        equipment_availability ? 1 : 0,
        equipment_condition
    ];
}

module.exports = {
    getBlankEquipment() {
        return {
            equipment_id: 0,
            area_id: 0,
            user_id: null,
            equipment_type: 'climbing_shoes',
            equipment_weight: 0,
            equipment_size: '',
            equipment_availability: 1,
            equipment_condition: 'good'
        };
    },

    async getAllEquipment(filters = {}) {
        const conditions = ["a.area_type = 'indoor'"];
        const params = [];

        if (filters.area_id) {
            conditions.push('e.area_id = ?');
            params.push(filters.area_id);
        }
        if (filters.user_id) {
            conditions.push('e.user_id = ?');
            params.push(filters.user_id);
        }
        if (filters.equipment_condition) {
            conditions.push('e.equipment_condition = ?');
            params.push(filters.equipment_condition);
        }
        if (filters.equipment_availability !== undefined) {
            conditions.push('e.equipment_availability = ?');
            params.push(filters.equipment_availability ? 1 : 0);
        }

        const sql = `SELECT e.*,
            a.area_name, a.address, a.city, a.country,
            CASE WHEN u.user_id IS NULL THEN NULL ELSE CONCAT(u.first_name, ' ', u.last_name) END AS current_borrower
            FROM Equipment e
            INNER JOIN ClimbingArea a ON e.area_id = a.area_id
            LEFT JOIN \`User\` u ON e.user_id = u.user_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY a.area_id, e.equipment_id`;
        const [rows] = await pool.execute(sql, params);
        return rows;
    },

    async getIndoorGyms() {
        const sql = `SELECT area_id, area_name, address, city, country
            FROM ClimbingArea
            WHERE area_type = 'indoor'
            ORDER BY area_name`;
        const [rows] = await pool.execute(sql);
        return rows;
    },

    async getBorrowers() {
        const sql = `SELECT user_id, first_name, last_name, email, climbing_level
            FROM \`User\`
            ORDER BY first_name, last_name`;
        const [rows] = await pool.execute(sql);
        return rows;
    },

    async getEquipmentById(equipmentId) {
        const sql = `SELECT e.*,
            a.area_name, a.address, a.city, a.country,
            CASE WHEN u.user_id IS NULL THEN NULL ELSE CONCAT(u.first_name, ' ', u.last_name) END AS current_borrower
            FROM Equipment e
            INNER JOIN ClimbingArea a ON e.area_id = a.area_id
            LEFT JOIN \`User\` u ON e.user_id = u.user_id
            WHERE e.equipment_id = ?`;
        const [rows] = await pool.execute(sql, [equipmentId]);
        return rows[0] ?? null;
    },

    async getEquipmentByUser(userId) {
        const sql = `SELECT e.*, a.area_name, a.city, a.country
            FROM Equipment e
            INNER JOIN ClimbingArea a ON a.area_id = e.area_id
            WHERE e.user_id = ? AND a.area_type = 'indoor'
            ORDER BY a.area_name, e.equipment_id`;
        const [rows] = await pool.execute(sql, [userId]);
        return rows;
    },

    async createEquipment(item) {
        const sql = `INSERT INTO Equipment
            (area_id, user_id, equipment_type, equipment_weight, equipment_size, equipment_availability, equipment_condition)
            VALUES (?, ?, ?, ?, ?, ?, ?)`;
        const [result] = await pool.execute(sql, equipmentValues(item));
        return result.insertId;
    },

    async updateEquipment(equipmentId, item) {
        const sql = `UPDATE Equipment
            SET area_id = ?, user_id = ?, equipment_type = ?, equipment_weight = ?,
                equipment_size = ?, equipment_availability = ?, equipment_condition = ?
            WHERE equipment_id = ?`;
        const [result] = await pool.execute(sql, [...equipmentValues(item), equipmentId]);
        return result.affectedRows;
    },

    async borrowEquipment(equipmentId, userId) {
        const sql = `UPDATE Equipment
            SET user_id = ?, equipment_availability = FALSE
            WHERE equipment_id = ?
              AND user_id IS NULL
              AND equipment_availability = TRUE
              AND equipment_condition IN ('new', 'good')`;
        const [result] = await pool.execute(sql, [userId, equipmentId]);
        return result.affectedRows;
    },

    async returnEquipment(equipmentId, userId = null) {
        if (userId !== null) {
            const sql = `UPDATE Equipment
                SET user_id = NULL, equipment_availability = TRUE
                WHERE equipment_id = ?
                  AND user_id = ?
                  AND equipment_condition IN ('new', 'good')`;
            const [result] = await pool.execute(sql, [equipmentId, userId]);
            return result.affectedRows;
        }
        const sql = `UPDATE Equipment
            SET user_id = NULL, equipment_availability = TRUE
            WHERE equipment_id = ?
              AND user_id IS NOT NULL
              AND equipment_condition IN ('new', 'good')`;
        const [result] = await pool.execute(sql, [equipmentId]);
        return result.affectedRows;
    },

    async markMaintenance(equipmentId) {
        const sql = `UPDATE Equipment
            SET equipment_condition = 'needs_maintenance', equipment_availability = FALSE
            WHERE equipment_id = ? AND user_id IS NULL`;
        const [result] = await pool.execute(sql, [equipmentId]);
        return result.affectedRows;
    },

    async reactivateEquipment(equipmentId) {
        const sql = `UPDATE Equipment
            SET equipment_condition = 'good', equipment_availability = TRUE
            WHERE equipment_id = ?
              AND user_id IS NULL
              AND equipment_condition = 'needs_maintenance'`;
        const [result] = await pool.execute(sql, [equipmentId]);
        return result.affectedRows;
    },

    async deleteEquipment(equipmentId) {
        const sql = 'DELETE FROM Equipment WHERE equipment_id = ?';
        const [result] = await pool.execute(sql, [equipmentId]);
        return result.affectedRows;
    }
};
