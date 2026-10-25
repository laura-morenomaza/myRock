<script setup>
import { computed, reactive, ref } from "vue";
import {
  areas, routes, routeTypes, wallProfiles, routeStatuses, areaName, optionLabel,
} from "../data/routes";

const emptyFilters = () => ({ name: "", area: "", type: "", difficulty: "", profile: "", status: "" });
const filters = reactive(emptyFilters());
const appliedFilters = ref(emptyFilters());
const grades = [...new Set(routes.map((route) => route.difficulty_level))].sort();
const visibleRoutes = computed(() => {
  const filter = appliedFilters.value;
  return routes.filter((route) =>
    route.route_name.toLocaleLowerCase().includes(filter.name.trim().toLocaleLowerCase()) &&
    (!filter.area || route.area_id === Number(filter.area)) &&
    (!filter.type || route.route_type === filter.type) &&
    (!filter.difficulty || route.difficulty_level === filter.difficulty) &&
    (!filter.profile || route.wall_profile === filter.profile) &&
    (!filter.status || route.route_status === filter.status)
  );
});

function applyFilters() {
  appliedFilters.value = { ...filters };
}

function resetFilters() {
  Object.assign(filters, emptyFilters());
  applyFilters();
}
</script>

<template>
  <main class="route-page">
    <div class="route-heading">
      <div>
        <h1>Routes</h1>
        <p class="route-subtitle">Find your next climb by name, area, type, difficulty, profile or status.</p>
      </div>
      <RouterLink class="route-button route-button-outline" :to="{ name: 'route-new' }">+ Add route</RouterLink>
    </div>

    <form class="route-filters" aria-label="Filter routes" @submit.prevent="applyFilters">
      <div class="route-filter-grid">
        <label class="route-filter">
          <span class="route-sr-only">Name</span>
          <input v-model="filters.name" type="search" placeholder="Name: search routes" />
        </label>
        <label class="route-filter route-select">
          <span class="route-sr-only">Climbing area</span>
          <select v-model="filters.area">
            <option value="">Climbing area: all areas</option>
            <option v-for="area in areas" :key="area.area_id" :value="String(area.area_id)">{{ area.area_name }}</option>
          </select>
        </label>
        <label class="route-filter route-select">
          <span class="route-sr-only">Type</span>
          <select v-model="filters.type">
            <option value="">Type: all types</option>
            <option v-for="option in routeTypes" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <label class="route-filter route-select">
          <span class="route-sr-only">Difficulty</span>
          <select v-model="filters.difficulty">
            <option value="">Difficulty: all grades</option>
            <option v-for="grade in grades" :key="grade" :value="grade">{{ grade }}</option>
          </select>
        </label>
        <label class="route-filter route-select">
          <span class="route-sr-only">Profile</span>
          <select v-model="filters.profile">
            <option value="">Profile: all profiles</option>
            <option v-for="option in wallProfiles" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <label class="route-filter route-select">
          <span class="route-sr-only">Status</span>
          <select v-model="filters.status">
            <option value="">Status: all statuses</option>
            <option v-for="option in routeStatuses" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
      </div>
      <div class="route-list-toolbar">
        <p role="status" aria-live="polite">{{ routes.length }} routes &middot; showing {{ visibleRoutes.length }}</p>
        <div class="route-buttons">
          <button type="button" class="route-reset" @click="resetFilters">Reset</button>
          <button type="submit" class="route-button route-button-primary">Apply filters</button>
        </div>
      </div>
    </form>

    <div class="route-table-container" tabindex="0" aria-label="Routes table, scroll horizontally to see all columns">
      <table class="route-table">
        <caption class="route-sr-only">Routes and their climbing areas, types, difficulties, profiles, statuses and actions</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Climbing area</th>
            <th scope="col">Type</th>
            <th scope="col">Difficulty</th>
            <th scope="col">Profile</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="route in visibleRoutes" :key="route.route_id">
            <th scope="row">{{ route.route_name }}</th>
            <td>{{ areaName(route.area_id) }}</td>
            <td>{{ optionLabel(routeTypes, route.route_type) }}</td>
            <td>{{ route.difficulty_level }}</td>
            <td>{{ optionLabel(wallProfiles, route.wall_profile) }}</td>
            <td :class="['route-status', `route-status-${route.route_status}`]">{{ optionLabel(routeStatuses, route.route_status) }}</td>
            <td>
              <div class="route-row-actions">
                <RouterLink :to="{ name: 'route-show', params: { id: route.route_id } }" :aria-label="`Show ${route.route_name}`">Show</RouterLink>
                <RouterLink :to="{ name: 'route-edit', params: { id: route.route_id } }" :aria-label="`Edit ${route.route_name}`">Edit</RouterLink>
                <button type="button" :aria-label="`Delete ${route.route_name}`">Delete</button>
              </div>
            </td>
          </tr>
          <tr v-if="visibleRoutes.length === 0">
            <td colspan="7" class="route-empty">
              <strong>No routes found</strong>
              <p>Try another name or reset the filters to see all routes.</p>
              <button type="button" class="route-reset" @click="resetFilters">Reset filters</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>
