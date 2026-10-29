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

Both views read `data/database.json` into independent copies. Borrow and Return
only affect the current view's memory; leaving or reloading it resets those
changes. The inventory Delete button has no action. Submitting Add/Edit returns
to the inventory without saving.
There is no local-storage persistence, generated frontend JSON, data-generation
script or backend write connected to Equipment. The source JSON is never changed.

Equipment layout styles shared by these two views are grouped under
`.equipment-page` in `src/style.css`; styles for filters and individual modes
remain scoped in their Vue component.

### Reading the Equipment code

The two views use `<script setup>`, like the Routes and Logbook views:

- Plain constants hold read-only areas and users from the JSON.
- `ref` holds a value that can change, such as the selected item or form.
  In JavaScript, access it with `.value`; Vue handles this automatically in HTML.
- `computed` calculates a value from other data, such as the filtered inventory.
- Buttons call ordinary functions: `applyFilters`, `borrowEquipment`, etc.
- `watch` prepares the record form when the route changes. This is needed because
  Show, Add, Edit and My borrowing reuse the same Vue component.

In the inventory, `pendingGym` and `pendingStatus` contain the dropdown choices.
Clicking Apply copies them into `appliedGym` and `appliedStatus`, which are used
by the list. This keeps filters from applying before the button is clicked.

Equipment objects are copied with `map` and `{ ...item }`. Changing a copy cannot
change the imported JSON. Formatting helpers only prepare text for display.

## Build

```sh
npm run build
```

When hosting the build, configure the server to return `index.html`
for frontend routes, because the router uses history mode.
