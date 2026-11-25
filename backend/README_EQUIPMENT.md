# Equipment Backend Branch

## Endpoints
Mounted at `/api/equipment`:
- `GET /list` (supports `?area_id=&user_id=&condition=&available=`)
- `GET /gyms` (indoor gyms for dropdowns)
- `GET /borrowers` (users list without password hashes)
- `GET /loans/:userId` (items currently borrowed by a user)
- `GET /show/:equipmentId`
- `POST /create`
- `POST /update/:equipmentId` (also supports `/update/0` insert)
- `POST /borrow/:equipmentId` (body: `{ "user_id": 4 }`)
- `POST /return/:equipmentId` (optional body: `{ "user_id": 4 }`)
- `POST /maintenance/:equipmentId`
- `POST /reactivate/:equipmentId`
- `DELETE /delete/:equipmentId` (also `GET /del/:equipmentId`)
