const climbingAreasRepo = require('../repository/climbing-areas.repository.js');

module.exports = {
    async getAllAreas(filters) {
        return climbingAreasRepo.getAllAreas(filters);
    }
};
