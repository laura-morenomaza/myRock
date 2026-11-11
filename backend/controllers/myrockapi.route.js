const express = require('express');
const router = express.Router();
const myrockRepo = require('../utils/myrock.repository.js');

router.get('/list', areaListAction);
router.get('/show/:areaId', async (request, response) => {
    const areaId = Number(request.params.areaId);
    if (!Number.isInteger(areaId) || areaId < 1) {
        return response.status(400).json({ error: "Invalid area ID" });
    }

    const area = await myrockRepo.getAreaById(areaId);
    if (!area) {
        return response.status(404).json({ error: "Climbing area not found" });
    }

    response.json(area);
});

router.post('/update/:areaId', async (request, response) => {
    const areaId = Number(request.params.areaId);
    const areaName = request.body?.area_name;

    if (!Number.isInteger(areaId) || areaId < 1) {
        return response.status(400).json({ error: "Invalid area ID" });
    }

    if (typeof areaName !== "string" || !areaName.trim() || areaName.trim().length > 80) {
        return response.status(400).json({ error: "Enter a name of 1 to 80 characters" });
    }

    const updated = await myrockRepo.updateAreaName(areaId, areaName.trim());

    if (updated === 0) {
        return response.status(404).json({ error: "Climbing area not found" });
    }

    response.json({ updated });
});

async function areaListAction(request, response) {
    const areas = await myrockRepo.getAllAreas();
    response.json(areas);
}

module.exports = router;
