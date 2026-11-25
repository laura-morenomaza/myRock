# Climbing Areas Backend Branch

## Endpoints
Mounted at `/myrockapi` and `/climbing-areas`:
- `GET /list` (supports `?search=...&type=indoor|outdoor`)
- `GET /map` (areas with coordinates)
- `GET /show/:areaId`
- `POST /create`
- `POST /update/:areaId` (also supports `/update/0` insert)
- `DELETE /delete/:areaId` (also `GET /del/:areaId`)
