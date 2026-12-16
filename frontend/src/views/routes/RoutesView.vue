<script>
import { isAdministrator } from "../../api";
import { requestCatalogue, routeTypes, wallProfiles, routeStatuses, optionLabel } from "../../data/routes";

const emptyFilters = () => ({
  name: "",
  area: "",
  type: "",
  difficulty: "",
  profile: "",
  status: "",
});

export default {
  name: "RoutesView",
  data() {
    return {
      routeTypes,
      wallProfiles,
      routeStatuses,
      areas: [],
      routes: [],
      loading: true,
      loadError: "",
      deletingId: null,
      deleteError: "",
      deleteMessage: "",
      filters: emptyFilters(),
      appliedFilters: emptyFilters(),
    };
  },
  computed: {
    canManage() {
      return isAdministrator.value;
    },
    grades() {
      return [...new Set(this.routes.map((route) => route.difficulty_level))].sort();
    },
    visibleRoutes() {
      const filter = this.appliedFilters;
      return this.routes.filter(
        (route) =>
          route.route_name.toLocaleLowerCase().includes(filter.name.trim().toLocaleLowerCase()) &&
          (!filter.area || route.area_id === Number(filter.area)) &&
          (!filter.type || route.route_type === filter.type) &&
          (!filter.difficulty || route.difficulty_level === filter.difficulty) &&
          (!filter.profile || route.wall_profile === filter.profile) &&
          (!filter.status || route.route_status === filter.status)
      );
    },
  },
  methods: {
    optionLabel,
    async deleteRoute(route) {
      if (this.deletingId !== null || !window.confirm(`Delete ${route.route_name}?`)) return;
      this.deletingId = route.route_id;
      this.deleteError = "";
      this.deleteMessage = "";
      try {
        await requestCatalogue(`/routes/delete/${route.route_id}`, {
          method: "DELETE",
        });
        this.routes = this.routes.filter((record) => record.route_id !== route.route_id);
        this.deleteMessage = `${route.route_name} was deleted.`;
      } catch (error) {
        this.deleteError = error.status ? error.message : "Could not delete the route. Try again.";
      } finally {
        this.deletingId = null;
      }
    },
    applyFilters() {
      this.appliedFilters = {
        ...this.filters,
      };
    },
    resetFilters() {
      Object.assign(this.filters, emptyFilters());
      this.applyFilters();
    },
  },
  async mounted() {
    try {
      [this.routes, this.areas] = await Promise.all([
        requestCatalogue("/routes/list"),
        requestCatalogue("/logbook/areas"),
      ]);
    } catch {
      this.loadError = "Could not load the routes catalogue. Reload the page to try again.";
    } finally {
      this.loading = false;
    }
  },
};
</script>

<template>
  <div>
    <div class="page-heading">
      <div>
        <h1>Routes</h1>
        <p class="page-subtitle">Find your next climb by name, area, type, difficulty, profile or status.</p>
      </div>
      <RouterLink v-if="canManage" class="action-button action-button-primary" :to="{ name: 'route-new' }">+ Add route</RouterLink>
    </div>

    <p v-if="loading" role="status">Loading routes…</p>
    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <form v-if="!loading && !loadError" class="filter-panel" aria-label="Filter routes" @submit.prevent="applyFilters">
      <div class="filter-grid">
        <label class="filter-field">
          <span>Name</span>
          <input v-model="filters.name" type="search" placeholder="Search routes" />
        </label>
        <label class="filter-field">
          <span>Climbing area</span>
          <select v-model="filters.area">
            <option value="">All areas</option>
            <option v-for="area in areas" :key="area.area_id" :value="String(area.area_id)">{{ area.area_name }}</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Type</span>
          <select v-model="filters.type">
            <option value="">All types</option>
            <option v-for="option in routeTypes" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Difficulty</span>
          <select v-model="filters.difficulty">
            <option value="">All grades</option>
            <option v-for="grade in grades" :key="grade" :value="grade">{{ grade }}</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Profile</span>
          <select v-model="filters.profile">
            <option value="">All profiles</option>
            <option v-for="option in wallProfiles" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <label class="filter-field">
          <span>Status</span>
          <select v-model="filters.status">
            <option value="">All statuses</option>
            <option v-for="option in routeStatuses" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
      </div>
      <div class="list-toolbar">
        <p role="status" aria-live="polite">{{ routes.length }} routes &middot; showing {{ visibleRoutes.length }}</p>
        <div class="button-group">
          <button type="button" class="reset-button" @click="resetFilters">Reset</button>
          <button type="submit" class="action-button action-button-primary">Apply filters</button>
        </div>
      </div>
    </form>

    <p v-if="deleteError" role="alert">{{ deleteError }}</p>
    <p v-if="deleteMessage" role="status">{{ deleteMessage }}</p>
    <div v-if="!loading && !loadError" class="data-table-container">
      <table class="data-table" role="table">
        <caption class="sr-only">Routes and their climbing areas, types, difficulties, profiles, statuses and actions</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Name</th>
            <th scope="col" role="columnheader">Climbing area</th>
            <th scope="col" role="columnheader">Type</th>
            <th scope="col" role="columnheader">Difficulty</th>
            <th scope="col" role="columnheader">Profile</th>
            <th scope="col" role="columnheader">Status</th>
            <th scope="col" role="columnheader">Actions</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row" v-for="route in visibleRoutes" :key="route.route_id">
            <th scope="row" role="rowheader">{{ route.route_name }}</th>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Climbing area</span><span>{{ route.area_name }}</span></td>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Type</span><span>{{ optionLabel(routeTypes, route.route_type) }}</span></td>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Difficulty</span><span>{{ route.difficulty_level }}</span></td>
            <td role="cell"><span class="mobile-label" aria-hidden="true">Profile</span><span>{{ optionLabel(wallProfiles, route.wall_profile) }}</span></td>
            <td role="cell">
              <span class="mobile-label" aria-hidden="true">Status</span>
              <span class="status-label" :class="`route-status-${route.route_status}`">{{ optionLabel(routeStatuses, route.route_status) }}</span>
            </td>
            <td role="cell">
              <span class="mobile-label" aria-hidden="true">Actions</span>
              <div class="row-actions">
                <RouterLink :to="{ name: 'route-show', params: { id: route.route_id } }" :aria-label="`Show ${route.route_name}`">Show</RouterLink>
                <RouterLink v-if="canManage" :to="{ name: 'route-edit', params: { id: route.route_id } }" :aria-label="`Edit ${route.route_name}`">Edit</RouterLink>
                <button v-if="canManage" type="button" class="danger-action" :aria-label="`Delete ${route.route_name}`" :disabled="deletingId !== null" @click="deleteRoute(route)">{{ deletingId === route.route_id ? 'Deleting…' : 'Delete' }}</button>
              </div>
            </td>
          </tr>
          <tr role="row" v-if="visibleRoutes.length === 0">
            <td role="cell" colspan="7" class="content-empty">
              <strong>No routes found</strong>
              <p>Try another name or reset the filters to see all routes.</p>
              <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
