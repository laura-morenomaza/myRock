<script setup>
/* The path is calculated relative to the folder containing the file where you are writing the import. */
import data from "../../../data/database.json.json";

const routes = data.Route;

function areaName(areaId) {
  const area = data.ClimbingArea.find((area) => area.area_id === areaId);
  return area ? area.area_name : "Unknown area";
}
</script>

<template>
  <main class="catalogue">
    <h1>Routes</h1>
    <p class="subtitle">Browse the routes and their climbing areas.</p>
    <p class="count">{{ routes.length }} routes</p>
    <div class="table-container" tabindex="0" aria-label="Routes table">
      <table>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Name</th>
            <th scope="col">Climbing area</th>
            <th scope="col">Type</th>
            <th scope="col">Difficulty</th>
            <th scope="col">Profile</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="route in routes" :key="route.route_id">
            <td>{{ route.route_id }}</td>
            <td>{{ route.route_name }}</td>
            <td>{{ areaName(route.area_id) }}</td>
            <td>{{ route.route_type }}</td>
            <td>{{ route.difficulty_level }}</td>
            <td>{{ route.wall_profile }}</td>
            <td :class="{ available: route.route_status === 'active' }">
              {{ route.route_status }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>
