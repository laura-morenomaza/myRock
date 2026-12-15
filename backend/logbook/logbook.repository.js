const pool = require('../utils/db.include.js');

module.exports = {
    async getAllAreas(){
        try {
            let sql = "SELECT * FROM ClimbingArea";
            const [rows, fields] = await pool.execute(sql);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getAllRoutes(){
        try {
            let sql = "SELECT * FROM Route";
            const [rows, fields] = await pool.execute(sql);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getAttemptByUser(userId){
        try {
            let sql = "SELECT * FROM ClimbingAttempt WHERE user_id = ?";
            const [rows, fields] = await pool.execute(sql, [userId]);
            console.log("Climbing Attempts fetched: " + rows.length);
            return rows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async getOneAttempt(attemptId){
        try {
            let sql = "SELECT * FROM ClimbingAttempt WHERE attempt_id = ?";
            const [rows, fields] = await pool.execute(sql, [attemptId]);
            console.log("Single Attempt fetched: "+rows.length);
            if (rows.length == 1) {
                return rows[0];
            } else {
                return false;
            }
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async delOneAttempt(attemptId, userId){
        try {
            let sql = "DELETE FROM ClimbingAttempt WHERE attempt_id = ? AND user_id = ?";
            const [okPacket, fields] = await pool.execute(sql, [attemptId, userId]);
            console.log("Delete " + JSON.stringify(okPacket));
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async addOneAttempt(userId, routeId, attemptDatetime, result, durationSeconds = null, perceivedDifficulty = null, notes = null){
        try {
            let sql = "INSERT INTO ClimbingAttempt (user_id, route_id, attempt_datetime, result, duration_seconds, perceived_difficulty, notes) VALUES (?, ?, ?, ?, ?, ?, ?)";
            const [okPacket, fields] = await pool.execute(sql, [
                userId,
                routeId,
                attemptDatetime,
                result,
                durationSeconds,
                perceivedDifficulty,
                notes
            ]);
            console.log("INSERT " + JSON.stringify(okPacket));
            return okPacket.insertId;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    },

    async editOneAttempt(attemptId, userId, routeId, attemptDatetime, result, durationSeconds, perceivedDifficulty, notes){
        try {
            let sql = "UPDATE ClimbingAttempt SET route_id=?, attempt_datetime=?, result=?, duration_seconds=?, perceived_difficulty=?, notes=? WHERE attempt_id=? AND user_id=?";
            const [okPacket, fields] = await pool.execute(sql, 
            [
                routeId,
                attemptDatetime,
                result,
                durationSeconds,
                perceivedDifficulty,
                notes,
                attemptId,
                userId
            ]);
            console.log("UPDATE " + JSON.stringify(okPacket));
            return okPacket.affectedRows;
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    }
};
