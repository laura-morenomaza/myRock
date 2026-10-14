<template>
  <main class="routes-page">
    <h1>Liste des voies et blocs</h1>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Nom</th>
            <th scope="col">Site</th>
            <th scope="col">Type</th>
            <th scope="col">Difficulté</th>
            <th scope="col">Profil</th>
            <th scope="col">Statut</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="route in routes" :key="route.route_id">
            <td>{{ route.route_id }}</td>
            <td>{{ route.route_name }}</td>
            <td>{{ getAreaName(route.area_id) }}</td>
            <td>{{ route.route_type }}</td>
            <td>{{ route.difficulty_level }}</td>
            <td>{{ route.wall_profile }}</td>
            <td :class="{ active: route.route_status === 'active' }">
              {{ route.route_status }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

<script>
import database from '../../../data/frontend.json'

export default {
  name: 'RoutesListView',
  data() {
    return {
      routes: database.Route,
      areas: database.ClimbingArea,
    }
  },
  methods: {
    getAreaName(areaId) {
      const area = this.areas.find(area => area.area_id === areaId)
      return area ? area.area_name : 'Site inconnu'
    },
  },
}
</script>

<style scoped>
.routes-page {
  max-width: 1100px;
  margin: 30px auto;
  padding: 0 20px;
}

h1 {
  color: #d65a25;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  background-color: #fff;
}

th, td {
  padding: 12px;
  border: 1px solid #ddd;
  text-align: left;
}

thead {
  background-color: #d65a25;
  color: #fff;
}

tr:nth-child(even) {
  background-color: #f9f9f9;
}

tbody tr:hover {
  background-color: #fff0e8;
}

.active {
  color: #287a38;
}
</style>
