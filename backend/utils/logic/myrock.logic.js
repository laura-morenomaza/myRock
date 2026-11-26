const climbingAreasRepo = require('../repository/climbing-areas.repository.js');
const equipmentRepo = require('../repository/equipment.repository.js');

module.exports = {
    async getAllAreas(filters) {
        return climbingAreasRepo.getAllAreas(filters);
    },

    async getAllEquipment(filters) {
        return equipmentRepo.getAllEquipment(filters);
    },

    async getAreasAndEquipment() {
        const [areas, equipment] = await Promise.all([
            climbingAreasRepo.getAllAreas(),
            equipmentRepo.getAllEquipment()
        ]);
        return { areas, equipment };
    }

};

