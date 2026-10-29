# myRock frontend

Vue 3 project using Vue CLI and Vue Router.

## Run

```sh
npm ci
npm run serve
```

Open http://localhost:8080/routes/list/all or click "Routes".

## Routes pages

`src/views/RoutesView.vue` lists routes from the root `data/database.json` with
name, climbing area, type, difficulty, profile and status filters.
`src/views/RouteRecordView.vue` displays route details and prototype add/edit
forms. Submit and Delete do not persist changes yet.

Shared catalogue styles live in `src/style.css`, imported once in `src/main.js`.
Use generic classes such as `content-page`, `page-heading`, `filter-grid`,
`record-panel` and `action-button` across the catalogue. Route-specific status
classes remain specific to Routes.
Keep styles specific to an individual component in its `<style scoped>` block.

## Equipment pages

`src/views/EquipmentView.vue` contains the inventory and selected-item preview.
`src/views/EquipmentRecordView.vue` handles Show, Add, Edit and My borrowing;
there is no separate detail component or equipment store.

Both views read `data/database.json` into independent copies. Borrow, Return and
Delete only affect the current view's memory; leaving or reloading it resets
those changes. Submitting Add/Edit returns to the inventory without saving.
There is no local-storage persistence, generated frontend JSON, data-generation
script or backend write connected to Equipment. The source JSON is never changed.

Equipment layout styles shared by these two views are grouped under
`.equipment-page` in `src/style.css`; styles for filters and individual modes
remain scoped in their Vue component.

## Build

```sh
npm run build
```

When hosting the build, configure the server to return `index.html`
for frontend routes, because the router uses history mode.
