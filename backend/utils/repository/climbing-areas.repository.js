const pool = require('../db.include.js');

// The INSERT and UPDATE statements use this same column order.
function areaValues({ area_name, area_type, address, city, country, latitude, longitude }) {
    return [area_name, area_type, address, city, country, latitude, longitude];
}

module.exports = {
    async getAllAreas() {
        try {
            const sql = `SELECT a.*,
                (EXISTS (SELECT 1 FROM Route r WHERE r.area_id = a.area_id)
                    OR EXISTS (SELECT 1 FROM Equipment e WHERE e.area_id = a.area_id)) AS has_dependencies
                FROM ClimbingArea a`;
            const [rows] = await pool.execute(sql);

            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getAreaById(areaId) {
        const sql = "SELECT * FROM ClimbingArea WHERE area_id = ?";
        const [rows] = await pool.execute(sql, [areaId]);
        return rows[0] ?? null;
    },

    async createArea(area) {
        const sql = `INSERT INTO ClimbingArea
            (area_name, area_type, address, city, country, latitude, longitude)
            VALUES (?, ?, ?, ?, ?, ?, ?)`;
        const [result] = await pool.execute(sql, areaValues(area));
        return result.insertId;
    },

    async updateArea(areaId, area) {
        const sql = `UPDATE ClimbingArea
            SET area_name = ?, area_type = ?, address = ?, city = ?, country = ?,
                latitude = ?, longitude = ?
            WHERE area_id = ?`;
        const [result] = await pool.execute(sql, [...areaValues(area), areaId]);
        return result.affectedRows;
    },

    async deleteArea(areaId) {
        const sql = "DELETE FROM ClimbingArea WHERE area_id = ?";
        const [result] = await pool.execute(sql, [areaId]);
        return result.affectedRows;
    }
};
