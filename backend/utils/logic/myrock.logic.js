const pool = require('../db.include.js');
const climbingAreasRepo = require('../repository/climbing-areas.repository.js');

module.exports = {
    async getAllAreas() {
        try {
            let records = [];
            records.push(await climbingAreasRepo.getAllAreas());
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    }
}    
