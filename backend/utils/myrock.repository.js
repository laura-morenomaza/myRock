const pool = require('./db.include.js');

module.exports = {
    async getAllAreas() {
        try {
            const sql = "SELECT * FROM ClimbingArea";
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

    async updateAreaName(areaId, areaName) {
        const sql = "UPDATE ClimbingArea SET area_name = ? WHERE area_id = ?";
        const [result] = await pool.execute(sql, [areaName, areaId]);
        return result.affectedRows;
    },

    async deleteArea(areaId) {
        const sql = "DELETE FROM ClimbingArea WHERE area_id = ?";
        const [result] = await pool.execute(sql, [areaId]);
        return result.affectedRows;
    }
};
