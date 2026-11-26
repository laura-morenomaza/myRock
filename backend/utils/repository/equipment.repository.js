const pool = require('../db.include.js');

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
        try {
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

            let sql = `SELECT e.*,
                a.area_name, a.address, a.city, a.country,
                CASE WHEN u.user_id IS NULL THEN NULL ELSE CONCAT(u.first_name, ' ', u.last_name) END AS current_borrower
                FROM Equipment e
                INNER JOIN ClimbingArea a ON e.area_id = a.area_id
                LEFT JOIN \`User\` u ON e.user_id = u.user_id
                WHERE ${conditions.join(' AND ')}
                ORDER BY a.area_id, e.equipment_id`;
            const [rows, fields] = await pool.execute(sql, params);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getIndoorGyms() {
        try {
            let sql = `SELECT area_id, area_name, address, city, country
                FROM ClimbingArea
                WHERE area_type = 'indoor'
                ORDER BY area_name`;
            const [rows, fields] = await pool.execute(sql);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getBorrowers() {
        try {
            let sql = `SELECT user_id, first_name, last_name, email, climbing_level
                FROM \`User\`
                ORDER BY first_name, last_name`;
            const [rows, fields] = await pool.execute(sql);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getEquipmentById(equipmentId) {
        try {
            let sql = `SELECT e.*,
                a.area_name, a.address, a.city, a.country,
                CASE WHEN u.user_id IS NULL THEN NULL ELSE CONCAT(u.first_name, ' ', u.last_name) END AS current_borrower
                FROM Equipment e
                INNER JOIN ClimbingArea a ON e.area_id = a.area_id
                LEFT JOIN \`User\` u ON e.user_id = u.user_id
                WHERE e.equipment_id = ?`;
            const [rows, fields] = await pool.execute(sql, [equipmentId]);
            if (rows.length == 1) {
                return rows[0];
            } else {
                return null;
            }
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getEquipmentByUser(userId) {
        try {
            let sql = `SELECT e.*, a.area_name, a.city, a.country
                FROM Equipment e
                INNER JOIN ClimbingArea a ON a.area_id = e.area_id
                WHERE e.user_id = ? AND a.area_type = 'indoor'
                ORDER BY a.area_name, e.equipment_id`;
            const [rows, fields] = await pool.execute(sql, [userId]);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async createEquipment(item) {
        try {
            let sql = `INSERT INTO Equipment
                (area_id, user_id, equipment_type, equipment_weight, equipment_size, equipment_availability, equipment_condition)
                VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const [okPacket, fields] = await pool.execute(sql, [
                item.area_id,
                item.user_id,
                item.equipment_type,
                item.equipment_weight,
                item.equipment_size,
                item.equipment_availability ? 1 : 0,
                item.equipment_condition,
            ]);
            return okPacket.insertId;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async updateEquipment(equipmentId, item) {
        try {
            let sql = `UPDATE Equipment
                SET area_id = ?, user_id = ?, equipment_type = ?, equipment_weight = ?,
                    equipment_size = ?, equipment_availability = ?, equipment_condition = ?
                WHERE equipment_id = ?`;
            const [okPacket, fields] = await pool.execute(sql, [
                item.area_id,
                item.user_id,
                item.equipment_type,
                item.equipment_weight,
                item.equipment_size,
                item.equipment_availability ? 1 : 0,
                item.equipment_condition,
                equipmentId,
            ]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async borrowEquipment(equipmentId, userId) {
        try {
            let sql = `UPDATE Equipment
                SET user_id = ?, equipment_availability = FALSE
                WHERE equipment_id = ?
                  AND user_id IS NULL
                  AND equipment_availability = TRUE
                  AND equipment_condition IN ('new', 'good')`;
            const [okPacket, fields] = await pool.execute(sql, [userId, equipmentId]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async returnEquipment(equipmentId, userId = null) {
        try {
            if (userId !== null) {
                let sql = `UPDATE Equipment
                    SET user_id = NULL, equipment_availability = TRUE
                    WHERE equipment_id = ?
                      AND user_id = ?
                      AND equipment_condition IN ('new', 'good')`;
                const [okPacket, fields] = await pool.execute(sql, [equipmentId, userId]);
                return okPacket.affectedRows;
            }
            let sql = `UPDATE Equipment
                SET user_id = NULL, equipment_availability = TRUE
                WHERE equipment_id = ?
                  AND user_id IS NOT NULL
                  AND equipment_condition IN ('new', 'good')`;
            const [okPacket, fields] = await pool.execute(sql, [equipmentId]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async markMaintenance(equipmentId) {
        try {
            let sql = `UPDATE Equipment
                SET equipment_condition = 'needs_maintenance', equipment_availability = FALSE
                WHERE equipment_id = ? AND user_id IS NULL`;
            const [okPacket, fields] = await pool.execute(sql, [equipmentId]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async reactivateEquipment(equipmentId) {
        try {
            let sql = `UPDATE Equipment
                SET equipment_condition = 'good', equipment_availability = TRUE
                WHERE equipment_id = ?
                  AND user_id IS NULL
                  AND equipment_condition = 'needs_maintenance'`;
            const [okPacket, fields] = await pool.execute(sql, [equipmentId]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async deleteEquipment(equipmentId) {
        try {
            let sql = 'DELETE FROM Equipment WHERE equipment_id = ?';
            const [okPacket, fields] = await pool.execute(sql, [equipmentId]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    }
};
