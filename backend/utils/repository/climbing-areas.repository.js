const pool = require('../db.include.js');

// The INSERT and UPDATE statements use this same column order.
function areaValues({ area_name, area_type, address, city, country, latitude, longitude }) {
    return [area_name, area_type, address, city, country, latitude, longitude];
}

module.exports = {
    getBlankArea() {
        return {
            area_id: 0,
            area_name: '',
            area_type: 'indoor',
            address: '',
            city: '',
            country: '',
            latitude: null,
            longitude: null
        };
    },

    async getAllAreas(filters = {}) {
        const conditions = [];
        const params = [];

        if (filters.search) {
            conditions.push('(a.area_name LIKE ? OR a.address LIKE ?)');
            const pattern = `%${filters.search}%`;
            params.push(pattern, pattern);
        }

        if (filters.area_type) {
            conditions.push('a.area_type = ?');
            params.push(filters.area_type);
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const sql = `SELECT a.*,
            COUNT(r.route_id) AS available_routes,
            (EXISTS (SELECT 1 FROM Route r2 WHERE r2.area_id = a.area_id)
                OR EXISTS (SELECT 1 FROM Equipment e WHERE e.area_id = a.area_id)) AS has_dependencies
            FROM ClimbingArea a
            LEFT JOIN Route r
                ON r.area_id = a.area_id AND r.route_status = 'active'
            ${whereClause}
            GROUP BY a.area_id, a.area_name, a.area_type, a.address, a.city, a.country, a.latitude, a.longitude
            ORDER BY a.area_name`;
        const [rows] = await pool.execute(sql, params);
        return rows;
    },

    async getMapAreas() {
        const sql = `SELECT area_id, area_name, area_type, address, city, country, latitude, longitude
            FROM ClimbingArea
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
            ORDER BY country, city, area_name`;
        const [rows] = await pool.execute(sql);
        return rows;
    },

    async getAreaById(areaId) {
        const sql = 'SELECT * FROM ClimbingArea WHERE area_id = ?';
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
        const sql = 'DELETE FROM ClimbingArea WHERE area_id = ?';
        const [result] = await pool.execute(sql, [areaId]);
        return result.affectedRows;
    }
};
