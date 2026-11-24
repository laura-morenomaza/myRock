const pool = require('../db.include.js');

const routeSelection = `SELECT r.*, a.area_name FROM \`Route\` r
    JOIN ClimbingArea a ON a.area_id = r.area_id`;

function routeValues({ area_id, route_name, route_type, difficulty_level, wall_profile, route_status }) {
    return [area_id, route_name, route_type, difficulty_level, wall_profile, route_status];
}

module.exports = {
    async getAllRoutes() {
        const [rows] = await pool.execute(`${routeSelection} ORDER BY r.route_id`);
        return rows;
    },

    async getRouteById(routeId) {
        const [rows] = await pool.execute(`${routeSelection} WHERE r.route_id = ?`, [routeId]);
        return rows[0] ?? null;
    },

    async createRoute(route) {
        const sql = `INSERT INTO \`Route\`
            (area_id, route_name, route_type, difficulty_level, wall_profile, route_status)
            VALUES (?, ?, ?, ?, ?, ?)`;
        const [result] = await pool.execute(sql, routeValues(route));
        return result.insertId;
    },

    async updateRoute(routeId, route) {
        const sql = `UPDATE \`Route\` SET area_id = ?, route_name = ?, route_type = ?,
            difficulty_level = ?, wall_profile = ?, route_status = ? WHERE route_id = ?`;
        const [result] = await pool.execute(sql, [...routeValues(route), routeId]);
        return result.affectedRows;
    },

    async deleteRoute(routeId) {
        const [result] = await pool.execute('DELETE FROM `Route` WHERE route_id = ?', [routeId]);
        return result.affectedRows;
    }
};
