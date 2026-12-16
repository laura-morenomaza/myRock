const pool = require('../utils/db.include.js');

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
        try {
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
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getMapAreas() {
        try {
            const sql = `SELECT area_id, area_name, area_type, address, city, country, latitude, longitude
                FROM ClimbingArea
                WHERE latitude IS NOT NULL AND longitude IS NOT NULL
                ORDER BY country, city, area_name`;
            const [rows] = await pool.execute(sql);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getAreaById(areaId) {
        try {
            const sql = 'SELECT * FROM ClimbingArea WHERE area_id = ?';
            const [rows] = await pool.execute(sql, [areaId]);
            return rows[0] ?? null;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async createArea(area) {
        try {
            const sql = `INSERT INTO ClimbingArea
                (area_name, area_type, address, city, country, latitude, longitude)
                VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const [okPacket, fields] = await pool.execute(sql, [
                area.area_name,
                area.area_type,
                area.address,
                area.city,
                area.country,
                area.latitude,
                area.longitude,
            ]);
            return okPacket.insertId;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async updateArea(areaId, area) {
        try {
            const sql = `UPDATE ClimbingArea
                SET area_name = ?, area_type = ?, address = ?, city = ?, country = ?,
                    latitude = ?, longitude = ?
                WHERE area_id = ?`;
            const [okPacket, fields] = await pool.execute(sql, [
                area.area_name,
                area.area_type,
                area.address,
                area.city,
                area.country,
                area.latitude,
                area.longitude,
                areaId,
            ]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async deleteArea(areaId) {
        try {
            const sql = 'DELETE FROM ClimbingArea WHERE area_id = ?';
            const [okPacket, fields] = await pool.execute(sql, [areaId]);
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    }
};
