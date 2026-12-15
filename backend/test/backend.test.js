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
    app.use(express.json());
    const session = require('express-session');
    app.use(session({ secret: 'test-secret', resave: false, saveUninitialized: false }));
    require('../utils/users.auth.js').initializeAuthentications(app);
    for (const entity of ['auth', 'climbing-areas', 'routes', 'equipment', 'logbook']) {
        app.use(entity === 'auth' ? '/auth' : `/api/${entity}`, require(`../${entity}/${entity}.controller.js`));
    }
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
    stub(t, 'logbook', 'getOneAttempt', async () => ({ duration_seconds: 90, perceived_difficulty: 3, notes: 'saved' }));
    const calls = [];
    const loggedOut = await http('/api/logbook/update/1', 'POST', {});
    assert.equal(loggedOut.status, 401);
    assert.deepEqual(loggedOut.body, { error: 'Log in to view your logbook.' });
    const input = { user_id: 2, route_id: 3, attempt_datetime: '2026-12-15', result: 'completed' };
    await logbook.updateAttempt('1', 2, input);
    await logbook.updateAttempt('1', 2, { ...input, notes: null });
    assert.deepEqual(calls[0].slice(5), [90, 3, 'saved']);
    assert.deepEqual(calls[1].slice(5), [90, 3, null]);
});

test('signup validates, normalizes and hashes before persistence', async t => {
    stub(t, 'users', 'createClimber', async saved => {
        assert.equal(saved.firstName, 'Ada'); assert.equal(saved.email, 'ada@example.com');
        assert.equal(await bcrypt.compare(profile.password, saved.passwordHash), true);
        assert.equal(bcrypt.getRounds(saved.passwordHash), 13); return 8;
    });
    await assert.rejects(users.createClimber({ ...profile, password: 'é'.repeat(37) }), { code: 'INVALID_INPUT' });
    assert.equal(await users.createClimber(profile), 8);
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
    stub(t, 'climbing-areas', 'createArea', async () => 7);
    stub(t, 'climbing-areas', 'deleteArea', async () => 1);
    stub(t, 'equipment', 'createEquipment', async () => 4);
    stub(t, 'equipment', 'deleteEquipment', async () => 1);
    stub(t, 'routes', 'createRoute', async () => 3);
    for (const [entity, body, key, id] of [['climbing-areas', area, 'areaId', 7], ['equipment', item, 'equipmentId', 4], ['routes', route, 'routeId', 3]]) {
        const result = await http(`/api/${entity}/create`, 'POST', body);
        assert.equal(result.status, 201); assert.deepEqual(result.body, { [key]: id });
        assert.equal(result.headers.get('location'), `/api/${entity}/show/${id}`);
    }
    assert.deepEqual((await http('/api/climbing-areas/update/0', 'POST', area)).body, { areaId: 7, operation: 'INSERT' });
    assert.deepEqual((await http('/api/equipment/update/0', 'POST', item)).body, { equipmentId: 4, rowsUpdated: 1, operation: 'INSERT' });
    for (const entity of ['climbing-areas', 'equipment']) {
        assert.equal((await http(`/api/${entity}/delete/1`, 'DELETE')).status, 204);
        assert.deepEqual((await http(`/api/${entity}/del/1`)).body, { rowsDeleted: 1 });
    }
});

test('HTTP maps domain failures and forwards unexpected exceptions', async t => {
    assert.equal((await http('/api/routes/show/no-id')).status, 400);
    stub(t, 'routes', 'getRouteById', async () => null);
    assert.equal((await http('/api/routes/show/1')).status, 404);
    stub(t, 'equipment', 'borrowEquipment', async () => 0);
    assert.equal((await http('/api/equipment/borrow/1', 'POST', { user_id: 2 })).status, 409);
    stub(t, 'climbing-areas', 'getMapAreas', async () => { throw new Error('offline'); });
    assert.equal((await http('/api/climbing-areas/map')).status, 500);
    stub(t, 'logbook', 'getOneAttempt', async () => false);
    const missing = await http('/api/logbook/update/1', 'POST', {});
    assert.equal(missing.status, 404); assert.deepEqual(missing.body, { error: 'Attempt not found.' });
    assert.match(missing.headers.get('content-type'), /text\/html/);
});

test('HTTP decodes equipment query strings into service filters', async t => {
    stub(t, 'equipment', 'getAllEquipment', async filters => {
        assert.deepEqual(filters, { area_id: 1, user_id: 2, equipment_condition: 'good', equipment_availability: false }); return [];
    });
    assert.deepEqual((await http('/api/equipment/list?area_id=1&user_id=2&condition=good&available=0')).body, []);
    assert.equal((await http('/api/equipment/list?area_id=invalid')).status, 400);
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

    assert.deepEqual((await http('/auth/logout', 'POST', {}, headers)).body, { user: null });
    assert.deepEqual((await http('/auth/status', 'GET', undefined, headers)).body, { user: null });
    assert.equal((await http('/api/logbook/me', 'GET', undefined, headers)).status, 401);
    assert.equal((await http('/api/logbook/add', 'POST', {}, headers)).status, 401);
});
