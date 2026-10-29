# myRock frontend

Vue 3 project using Vue CLI and Vue Router.

## Run

```sh
npm ci
npm run serve
```

Open http://localhost:8080/routes/list/all or click "Routes".

## Routes pages

`src/views/RoutesView.vue` lists routes from `../data/database.json` with
name, climbing area, type, difficulty, profile and status filters.
`src/views/RouteRecordView.vue` displays route details and prototype add/edit
forms. Submit and Delete do not persist changes yet.

Shared route styles live in `src/style.css`, imported once in `src/main.js`.
Keep styles specific to an individual component in its `<style scoped>` block.

## Build

```sh
npm run build
```

When hosting the build, configure the server to return `index.html`
for frontend routes, because the router uses history mode.
