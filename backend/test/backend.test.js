const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const bcrypt = require('bcrypt');

// Tests exercise services and HTTP contracts without opening a database connection.
const poolPath = require.resolve('../utils/db.include.js');
require.cache[poolPath] = { id: poolPath, filename: poolPath, loaded: true, exports: {
    execute() { throw new Error('Unexpected database access in test'); }
} };
const repos = Object.fromEntries(['users', 'climbing-areas', 'routes', 'equipment', 'logbook'].map(name =>
    [name, require(`../${name}/${name}.repository.js`)]));
const equipment = require('../equipment/equipment.service.js');
const areas = require('../climbing-areas/climbing-areas.service.js');
const routes = require('../routes/routes.service.js');
const logbook = require('../logbook/logbook.service.js');
const users = require('../users/users.service.js');
const auth = require('../auth/auth.service.js');
const area = { area_name: ' Gym ', area_type: 'indoor', address: ' Street ', city: ' Paris ', country: ' France ', latitude: '48.8', longitude: '2.3' };
const item = { area_id: '1', equipment_type: ' shoes ', equipment_weight: '0.5', equipment_size: ' 42 ', equipment_condition: 'good' };
const route = { area_id: '1', route_name: ' Climb ', difficulty_level: ' 6a ', route_type: 'route', wall_profile: 'vertical', route_status: 'active' };
const profile = { firstName: ' Ada ', lastName: ' Climber ', email: ' ADA@EXAMPLE.COM ', password: 'a-valid-password', climbingLevel: ' 6a ' };
function stub(t, entity, method, implementation) { return t.mock.method(repos[entity], method, implementation); }
function dbError(code) { return Object.assign(new Error('database constraint'), { code }); }

let server, base;
before(async () => {
    const app = express();
    app.use(express.json({ type: ['application/json', 'text/plain'] }));
    const session = require('express-session');
    app.use(session({ secret: 'test-secret', resave: false, saveUninitialized: false }));
    require('../utils/users.auth.js').initializeAuthentications(app);
    for (const entity of ['auth', 'climbing-areas', 'routes', 'equipment', 'logbook', 'users']) {
        app.use(entity === 'auth' ? '/auth' : `/api/${entity}`, require(`../${entity}/${entity}.controller.js`));
    }
    app.use((request, response) => response.status(404).json({ error: 'Endpoint not found.' }));
    app.use((error, request, response, next) => response.status(500).json({ error: 'Unexpected error' }));
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
    base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { if (server) await new Promise(resolve => server.close(resolve)); });
async function http(path, method = 'GET', body, headers = {}) {
    const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await response.text();
    return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null };
}

async function loginAs(t, user) {
    const hash = await bcrypt.hash(profile.password, 4);
    stub(t, 'users', 'findCredentialsByEmail', async () => ({ user_id: user.user_id, password_hash: hash }));
    stub(t, 'users', 'findUserById', async () => user);
    const login = await http('/auth/login', 'POST', profile);
    assert.equal(login.status, 200);
    return { Cookie: login.headers.get('set-cookie').split(';')[0] };
}

test('area validation normalizes coordinates and requires them as a pair', async t => {
    stub(t, 'climbing-areas', 'createArea', async values => {
        assert.equal(values.area_name, 'Gym'); assert.equal(values.latitude, 48.8); assert.equal(values.longitude, 2.3); return 7;
    });
    assert.equal(await areas.createArea(area), 7);
    await assert.rejects(areas.createArea({ ...area, longitude: '' }), { code: 'INVALID_INPUT', message: 'Enter both coordinates or leave both blank.' });
});

test('area constraints become business conflicts and unknown errors propagate', async t => {
    stub(t, 'climbing-areas', 'updateArea', async () => { throw dbError('ER_SIGNAL_EXCEPTION'); });
    await assert.rejects(areas.updateArea(1, area), { code: 'CONFLICT' });
    stub(t, 'climbing-areas', 'deleteArea', async () => { throw dbError('ER_ROW_IS_REFERENCED_2'); });
    await assert.rejects(areas.deleteArea(1), { code: 'CONFLICT' });
    const failure = new Error('connection lost');
    stub(t, 'climbing-areas', 'getAreaById', async () => { throw failure; });
    await assert.rejects(areas.getArea(1), error => error === failure);
});

test('equipment availability follows borrower and maintenance rules', async t => {
    const saved = [];
    stub(t, 'equipment', 'createEquipment', async values => { saved.push(values); return 4; });
    await equipment.createEquipment({ ...item, user_id: '2', equipment_availability: true });
    await equipment.createEquipment({ ...item, equipment_condition: 'needs_maintenance', equipment_availability: true });
    assert.equal(saved[0].equipment_availability, false);
    assert.equal(saved[0].user_id, 2);
    assert.equal(saved[0].equipment_type, 'shoes');
    assert.equal(saved[1].equipment_availability, false);
    await assert.rejects(equipment.createEquipment({ ...item, user_id: 2, equipment_condition: 'needs_maintenance' }), { code: 'INVALID_INPUT' });
    assert.equal(saved.length, 2);
});

test('borrowing checks atomic repository result before fetching updated equipment', async t => {
    let available = false;
    stub(t, 'equipment', 'borrowEquipment', async (id, user) => { assert.equal(id, 4); assert.equal(user, 2); return available ? 1 : 0; });
    const read = stub(t, 'equipment', 'getEquipmentById', async () => ({ equipment_id: 4, user_id: 2 }));
    await assert.rejects(equipment.borrowEquipment(4, 2), { code: 'CONFLICT' });
    assert.equal(read.mock.callCount(), 0);
    available = true;
    assert.deepEqual(await equipment.borrowEquipment(4, 2), { borrowed: 1, equipment: { equipment_id: 4, user_id: 2 } });
});

test('return, maintenance and reactivation reject invalid state transitions', async t => {
    stub(t, 'equipment', 'returnEquipment', async () => 0);
    stub(t, 'equipment', 'markMaintenance', async () => 0);
    stub(t, 'equipment', 'reactivateEquipment', async () => 0);
    await assert.rejects(equipment.returnEquipment(4, 2), { code: 'CONFLICT' });
    await assert.rejects(equipment.markMaintenance(4), { code: 'CONFLICT' });
    await assert.rejects(equipment.reactivateEquipment(4), { code: 'CONFLICT' });
});

test('route validation and history protection work without HTTP', async t => {
    const save = stub(t, 'routes', 'createRoute', async values => { assert.equal(values.route_name, 'Climb'); return 3; });
    assert.equal(await routes.createRoute(route), 3);
    await assert.rejects(routes.createRoute({ ...route, route_status: 'invalid' }), { code: 'INVALID_INPUT' });
    assert.equal(save.mock.callCount(), 1);
    stub(t, 'routes', 'deleteRoute', async () => { throw dbError('ER_ROW_IS_REFERENCED_2'); });
    await assert.rejects(routes.deleteRoute('3'), { code: 'CONFLICT' });
    await assert.rejects(routes.getRoute('1.5'), { code: 'INVALID_INPUT' });
});

test('logbook update preserves omitted optional fields but accepts explicit null', async t => {
    stub(t, 'logbook', 'getOneAttempt', async () => ({ user_id: 2, duration_seconds: 90, perceived_difficulty: 3, notes: 'saved' }));
    const calls = [];
    stub(t, 'logbook', 'editOneAttempt', async (...values) => { calls.push(values); return 1; });
    const input = { route_id: 3, attempt_datetime: '2026-12-15', result: 'completed' };
    await logbook.updateAttempt('1', 2, input);
    await logbook.updateAttempt('1', 2, { ...input, notes: null });
    assert.deepEqual(calls[0].slice(5), [90, 3, 'saved']);
    assert.deepEqual(calls[1].slice(5), [90, 3, null]);
});

test('signup validates, normalizes and hashes before persistence', async t => {
    stub(t, 'users', 'createClimber', async saved => {
        assert.equal(saved.firstName, 'Ada'); assert.equal(saved.email, 'ada@example.com');
        assert.equal(saved.user_role, undefined);
        assert.equal(await bcrypt.compare(profile.password, saved.passwordHash), true);
        assert.equal(bcrypt.getRounds(saved.passwordHash), 13); return 8;
    });
    await assert.rejects(users.createClimber({ ...profile, password: 'é'.repeat(37) }), { code: 'INVALID_INPUT' });
    assert.equal(await users.createClimber({ ...profile, user_role: 'administrator' }), 8);
});

test('authentication returns profile and rejects wrong passwords or missing profiles', async t => {
    const hash = await bcrypt.hash(profile.password, 4);
    stub(t, 'users', 'findCredentialsByEmail', async email => { assert.equal(email, 'ada@example.com'); return { user_id: 8, password_hash: hash }; });
    let user = { user_id: 8, first_name: 'Ada' };
    stub(t, 'users', 'findUserById', async () => user);
    assert.deepEqual(await auth.authenticate(profile), user);
    await assert.rejects(auth.authenticate({ ...profile, password: 'wrong' }), { code: 'INVALID_CREDENTIALS' });
    user = null;
    await assert.rejects(auth.authenticate(profile), { code: 'INVALID_CREDENTIALS' });
});

test('HTTP preserves creation headers, legacy ID 0 and delete responses', async t => {
    const headers = await loginAs(t, { user_id: 8, user_role: 'administrator' });
    stub(t, 'climbing-areas', 'createArea', async () => 7);
    stub(t, 'climbing-areas', 'deleteArea', async () => 1);
    stub(t, 'equipment', 'createEquipment', async () => 4);
    stub(t, 'equipment', 'deleteEquipment', async () => 1);
    stub(t, 'routes', 'createRoute', async () => 3);
    for (const [entity, body, key, id] of [['climbing-areas', area, 'areaId', 7], ['equipment', item, 'equipmentId', 4], ['routes', route, 'routeId', 3]]) {
        const result = await http(`/api/${entity}/create`, 'POST', body, headers);
        assert.equal(result.status, 201); assert.deepEqual(result.body, { [key]: id });
        assert.equal(result.headers.get('location'), `/api/${entity}/show/${id}`);
    }
    assert.deepEqual((await http('/api/climbing-areas/update/0', 'POST', area, headers)).body, { areaId: 7, operation: 'INSERT' });
    assert.deepEqual((await http('/api/equipment/update/0', 'POST', item, headers)).body, { equipmentId: 4, rowsUpdated: 1, operation: 'INSERT' });
    for (const entity of ['climbing-areas', 'equipment']) {
        assert.equal((await http(`/api/${entity}/delete/1`, 'DELETE', undefined, headers)).status, 204);
        assert.equal((await http(`/api/${entity}/del/1`, 'GET', undefined, headers)).status, 404);
    }
});

test('HTTP maps domain failures and forwards unexpected exceptions', async t => {
    const headers = await loginAs(t, { user_id: 2, user_role: 'climber' });
    assert.equal((await http('/api/routes/show/no-id')).status, 400);
    stub(t, 'routes', 'getRouteById', async () => null);
    assert.equal((await http('/api/routes/show/1')).status, 404);
    stub(t, 'equipment', 'borrowEquipment', async () => 0);
    assert.equal((await http('/api/equipment/borrow/1', 'POST', {}, headers)).status, 409);
    stub(t, 'climbing-areas', 'getMapAreas', async () => { throw new Error('offline'); });
    assert.equal((await http('/api/climbing-areas/map')).status, 500);
    const loggedOut = await http('/api/logbook/update/1', 'POST', {});
    assert.equal(loggedOut.status, 401);
    assert.deepEqual(loggedOut.body, { error: 'Log in to view your logbook.' });
});

test('HTTP decodes equipment query strings into service filters', async t => {
    const headers = await loginAs(t, { user_id: 8, user_role: 'administrator' });
    stub(t, 'equipment', 'getAllEquipment', async filters => {
        assert.deepEqual(filters, { area_id: 1, user_id: 2, equipment_condition: 'good', equipment_availability: false }); return [];
    });
    assert.deepEqual((await http('/api/equipment/list?area_id=1&user_id=2&condition=good&available=0', 'GET', undefined, headers)).body, []);
    assert.equal((await http('/api/equipment/list?area_id=invalid')).status, 400);
});

test('HTTP admin permission checks cover all shared writes and the user directory', async t => {
    const user = { user_id: 8, user_role: 'climber' };
    const climberHeaders = await loginAs(t, user);
    stub(t, 'logbook', 'getAllRoutes', async () => []);
    stub(t, 'equipment', 'getIndoorGyms', async () => []);
    const guest = await http('/auth/guest', 'POST');
    const guestHeaders = { Cookie: guest.headers.get('set-cookie').split(';')[0] };

    const protectedRoutes = [
        ['POST', '/climbing-areas/create'], ['POST', '/climbing-areas/update/0'], ['DELETE', '/climbing-areas/delete/1'],
        ['POST', '/routes/create'], ['POST', '/routes/update/1'], ['DELETE', '/routes/delete/1'],
        ['POST', '/equipment/create'], ['POST', '/equipment/update/0'], ['DELETE', '/equipment/delete/1'],
        ['POST', '/equipment/maintenance/1'], ['POST', '/equipment/reactivate/1'], ['GET', '/equipment/borrowers'],
        ['GET', '/users/list'], ['POST', '/users/update/1'], ['DELETE', '/users/delete/1']
    ];
    for (const [method, path] of protectedRoutes) {
        assert.equal((await http(`/api${path}`, method)).status, 401, path);
        assert.equal((await http(`/api${path}`, method, undefined, guestHeaders)).status, 401, path);
        assert.equal((await http(`/api${path}`, method, undefined, climberHeaders)).status, 403, path);
    }

    stub(t, 'routes', 'getAllRoutes', async () => []);
    assert.equal((await http('/api/routes/list')).status, 200);
    user.user_role = 'administrator';
    stub(t, 'users', 'listUsers', async () => [user]);
    const list = await http('/api/users/list', 'GET', undefined, climberHeaders);
    assert.equal(list.status, 200);
    assert.equal(list.headers.get('cache-control'), 'no-store');
    assert.deepEqual(list.body, [user]);
    user.user_role = 'climber';
    assert.equal((await http('/api/users/list', 'GET', undefined, climberHeaders)).status, 403);
});

test('HTTP accounts can be managed by admins while roles and credentials are excluded from profile edits', async t => {
    const headers = await loginAs(t, { user_id: 8, user_role: 'administrator' });
    const pool = require.cache[poolPath].exports;
    t.mock.method(pool, 'execute', async (sql, params) => {
        assert.ok(sql.includes("WHERE user_id = ? AND user_role = 'climber'"));
        if (sql.startsWith('UPDATE')) assert.deepEqual(params, ['Ada', 'Climber', '6a', 2]);
        if (sql.startsWith('DELETE') && params[0] === 2) throw dbError('ER_ROW_IS_REFERENCED_2');
        return [{ affectedRows: params.at(-1) === 8 ? 0 : 1 }];
    });
    const input = { ...profile, user_role: 'administrator', password_hash: 'ignored' };
    assert.equal((await http('/api/users/update/2', 'POST', input, headers)).status, 204);
    assert.equal((await http('/api/users/delete/2', 'DELETE', undefined, headers)).status, 409);
    assert.equal((await http('/api/users/delete/8', 'DELETE', undefined, headers)).status, 404);
    assert.equal((await http('/api/users/delete/3', 'DELETE', undefined, headers)).status, 204);
});

test('HTTP equipment lending uses the session identity and borrower details are private', async t => {
    const headers = await loginAs(t, { user_id: 2, user_role: 'climber' });
    const borrowed = { equipment_id: 4, equipment_availability: false, user_id: 2, current_borrower: 'Ada Climber' };
    stub(t, 'equipment', 'getEquipmentById', async () => borrowed);
    stub(t, 'equipment', 'getAllEquipment', async () => [borrowed]);
    stub(t, 'equipment', 'getEquipmentByUser', async userId => { assert.equal(userId, 2); return [borrowed]; });
    stub(t, 'equipment', 'borrowEquipment', async (id, userId) => { assert.equal(userId, 2); return 1; });
    stub(t, 'equipment', 'returnEquipment', async (id, userId) => { assert.equal(userId, 2); return 1; });

    assert.equal((await http('/api/equipment/borrow/4', 'POST', { user_id: 2 })).status, 401);
    assert.equal((await http('/api/equipment/return/4', 'POST')).status, 401);
    assert.equal((await http('/api/equipment/loans/3', 'GET', undefined, headers)).status, 403);
    assert.equal((await http('/api/equipment/list?user_id=3', 'GET', undefined, headers)).status, 403);
    assert.deepEqual((await http('/api/equipment/loans/me', 'GET', undefined, headers)).body, [borrowed]);
    assert.deepEqual((await http('/api/equipment/list')).body, [{ ...borrowed, user_id: null, current_borrower: null }]);
    assert.equal((await http('/api/equipment/show/4')).body.current_borrower, null);
    assert.equal((await http('/api/equipment/show/4', 'GET', undefined, headers)).body.current_borrower, borrowed.current_borrower);
    assert.equal((await http('/api/equipment/borrow/4', 'POST', { user_id: 3 }, headers)).status, 200);
    assert.equal((await http('/api/equipment/return/4', 'POST', { user_id: 3 }, headers)).status, 200);
});

test('HTTP login, status and logout retain Passport sessions', async t => {
    const user = { user_id: 8, first_name: 'Ada' };
    const hash = await bcrypt.hash(profile.password, 4);
    stub(t, 'users', 'findCredentialsByEmail', async () => ({ user_id: 8, password_hash: hash }));
    stub(t, 'users', 'findUserById', async () => user);
    assert.equal((await http('/auth/login', 'POST', {})).status, 400);
    assert.equal((await http('/auth/login', 'POST', { ...profile, password: 'wrong' })).status, 401);
    const loggedIn = await http('/auth/login', 'POST', profile);
    assert.equal(loggedIn.status, 200); assert.deepEqual(loggedIn.body, { user });
    const headers = { Cookie: loggedIn.headers.get('set-cookie').split(';')[0] };
    const status = await http('/auth/status', 'GET', undefined, headers);
    assert.deepEqual(status.body, { user }); assert.equal(status.headers.get('cache-control'), 'no-store');

    stub(t, 'logbook', 'getAttemptByUser', async userId => {
        assert.equal(userId, user.user_id);
        return [];
    });
    stub(t, 'logbook', 'addOneAttempt', async userId => {
        assert.equal(userId, user.user_id);
        return 12;
    });
    const attempts = await http('/api/logbook/me', 'GET', undefined, headers);
    assert.equal(attempts.status, 200);
    assert.deepEqual(attempts.body, []);
    assert.equal(attempts.headers.get('cache-control'), 'no-store');
    const addedAttempt = await http('/api/logbook/add', 'POST', {
        route_id: 3, attempt_datetime: '2026-12-15 12:00:00', result: 'completed'
    }, headers);
    assert.deepEqual(addedAttempt.body, { attemptId: 12 });

    stub(t, 'logbook', 'getOneAttempt', async () => false);
    const missing = await http('/api/logbook/update/1', 'POST', {}, headers);
    assert.equal(missing.status, 404);
    assert.deepEqual(missing.body, { error: 'Attempt not found.' });
    assert.match(missing.headers.get('content-type'), /text\/html/);

    t.mock.method(require.cache[poolPath].exports, 'execute', async (sql, params) => {
        assert.equal(sql, 'DELETE FROM ClimbingAttempt WHERE attempt_id = ? AND user_id = ?');
        assert.deepEqual(params, ['12', user.user_id]);
        return [{ affectedRows: 1 }];
    });
    assert.deepEqual((await http('/api/logbook/del/12', 'DELETE', undefined, headers)).body, { rowsDeleted: 1 });

    assert.deepEqual((await http('/auth/logout', 'POST', {}, headers)).body, { user: null });
    assert.deepEqual((await http('/auth/status', 'GET', undefined, headers)).body, { user: null });
    assert.equal((await http('/api/logbook/me', 'GET', undefined, headers)).status, 401);
    assert.equal((await http('/api/logbook/add', 'POST', {}, headers)).status, 401);
});

test('HTTP guest Logbook changes stay in their session until logout', async t => {
    stub(t, 'logbook', 'getAllRoutes', async () => [{ route_id: 3 }]);
    stub(t, 'equipment', 'getIndoorGyms', async () => [{ area_id: 7 }]);
    const guest = await http('/auth/guest', 'POST');
    assert.equal(guest.status, 201);
    const headers = { Cookie: guest.headers.get('set-cookie').split(';')[0], 'Content-Type': 'text/plain' };
    const demo = guest.body.guest.attempts.at(-1);
    const shownDemo = await http(`/api/logbook/show/${demo.attempt_id}`, 'GET', undefined, headers);
    assert.equal(shownDemo.status, 200);
    assert.deepEqual(shownDemo.body, demo);

    assert.equal((await http('/api/logbook/del/4', 'DELETE', undefined, headers)).status, 200);
    const input = { route_id: 3, attempt_datetime: '2026-12-15 12:00:00', result: 'completed', notes: 'Guest test' };
    assert.equal((await http('/api/logbook/add', 'POST', {}, headers)).status, 400);
    const [first, second] = await Promise.all([
        http('/api/logbook/add', 'POST', input, headers),
        http('/api/logbook/add', 'POST', { ...input, notes: 'Second tab' }, headers)
    ]);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.deepEqual([first.body.attemptId, second.body.attemptId].sort(), [5, 6]);

    const attemptId = first.body.attemptId;
    const shown = await http(`/api/logbook/show/${attemptId}`, 'GET', undefined, headers);
    assert.equal(shown.body.notes, 'Guest test');
    assert.equal(shown.body.attempt_datetime, '2026-12-15T12:00:00');
    const updated = await http(`/api/logbook/update/${attemptId}`, 'POST', {
        ...input, result: 'failed', notes: null, attempt_id: 1, user_id: 42
    }, headers);
    assert.deepEqual(updated.body, { attemptUpdated: 1 });
    const list = await http('/api/logbook/me', 'GET', undefined, headers);
    const edited = list.body.find(attempt => attempt.attempt_id === attemptId);
    assert.equal(edited.result, 'failed');
    assert.equal(edited.notes, null);
    assert.equal(edited.user_id, undefined);
    assert.ok(list.body.some(attempt => attempt.attempt_id === second.body.attemptId));

    const otherGuest = await http('/auth/guest', 'POST');
    const otherHeaders = { Cookie: otherGuest.headers.get('set-cookie').split(';')[0] };
    assert.equal((await http(`/api/logbook/show/${attemptId}`, 'GET', undefined, otherHeaders)).status, 404);
    assert.equal((await http(`/api/logbook/update/${attemptId}`, 'POST', input, otherHeaders)).status, 404);
    assert.equal((await http(`/api/logbook/del/${attemptId}`, 'DELETE', undefined, otherHeaders)).status, 404);

    const deleted = await http(`/api/logbook/del/${attemptId}`, 'DELETE', undefined, headers);
    assert.deepEqual(deleted.body, { rowsDeleted: 1 });
    assert.equal((await http(`/api/logbook/show/${attemptId}`, 'GET', undefined, headers)).status, 404);
    const logout = await http('/auth/logout', 'POST', undefined, headers);
    assert.equal(logout.status, 200);
    assert.ok(logout.headers.get('set-cookie').startsWith('connect.sid=;'));
    assert.deepEqual((await http('/auth/status', 'GET', undefined, headers)).body, { user: null });
    assert.equal((await http(`/api/logbook/show/${second.body.attemptId}`, 'GET', undefined, headers)).status, 401);
});
