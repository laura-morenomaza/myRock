# myRock frontend

Vue 3 project using Vue CLI and Vue Router.

## Run

```sh
npm ci
npm run serve
```

Open http://localhost:8080/routes/list/all or click "Liste des voies".

## List page

`src/views/RoutesListView.vue` displays the Route records from
`../data/database.json` in a table. A `v-for` creates one row per route.
`getAreaName()` finds the site's name using `area_id`.

The page uses basic custom CSS: an orange header, borders, alternating
row backgrounds, and a hover effect. The table can scroll horizontally
on smaller screens. The JSON is read only.

`src/router/index.js` connects the homepage and the list page.

## Build

```sh
npm run build
```

When hosting the build, configure the server to return `index.html`
for frontend routes, because the router uses history mode.
