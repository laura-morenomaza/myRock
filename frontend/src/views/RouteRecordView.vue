<script setup>
import { computed, reactive, watch } from "vue";
import { useRoute } from "vue-router";
import {
  areas, routes, routeTypes, wallProfiles, routeStatuses, areaName, optionLabel,
} from "../data/routes";

const page = useRoute();
const isNew = computed(() => page.name === "route-new");
const isForm = computed(() => isNew.value || page.name === "route-edit");
const route = computed(() => routes.find((item) => String(item.route_id) === page.params.id));
const form = reactive({});

watch(() => [page.name, page.params.id], () => {
  Object.assign(form, {
    route_name: "", area_id: "", route_type: "", difficulty_level: "", wall_profile: "", route_status: "",
  }, isNew.value ? {} : route.value);
}, { immediate: true });
</script>

<template>
  <main class="route-page">
    <RouterLink class="route-back" :to="{ name: 'routes-list' }">&larr; Back to routes</RouterLink>
    <template v-if="isNew || route">
      <div class="route-heading">
        <div>
          <h1>{{ isNew ? 'Add route' : isForm ? 'Edit route' : route.route_name }}</h1>
          <p class="route-subtitle">{{ isForm ? 'Enter the route details below.' : 'Route datasheet' }}</p>
        </div>
        <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'route-edit', params: { id: route.route_id } }">Edit route</RouterLink>
      </div>

      <form v-if="isForm" class="route-record" aria-label="Route details" novalidate @submit.prevent>
        <div class="route-form-grid">
          <label>
            <span>Name</span>
            <input v-model="form.route_name" type="text" maxlength="80" />
          </label>
          <label>
            <span>Climbing area</span>
            <select v-model="form.area_id">
              <option disabled value="">Select a climbing area</option>
              <option v-for="area in areas" :key="area.area_id" :value="area.area_id">{{ area.area_name }}</option>
            </select>
          </label>
          <label>
            <span>Type</span>
            <select v-model="form.route_type">
              <option disabled value="">Select a type</option>
              <option v-for="option in routeTypes" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <label>
            <span>Difficulty</span>
            <input v-model="form.difficulty_level" type="text" maxlength="20" />
          </label>
          <label>
            <span>Profile</span>
            <select v-model="form.wall_profile">
              <option disabled value="">Select a profile</option>
              <option v-for="option in wallProfiles" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <label>
            <span>Status</span>
            <select v-model="form.route_status">
              <option disabled value="">Select a status</option>
              <option v-for="option in routeStatuses" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
        </div>
        <div class="route-form-actions button-group">
          <RouterLink class="action-button action-button-outline" :to="{ name: 'routes-list' }">Cancel</RouterLink>
          <button type="submit" class="action-button action-button-primary">Submit</button>
        </div>
      </form>

      <dl v-else class="route-record route-datasheet">
        <div><dt>Route ID</dt><dd>{{ route.route_id }}</dd></div>
        <div><dt>Name</dt><dd>{{ route.route_name }}</dd></div>
        <div><dt>Climbing area</dt><dd>{{ areaName(route.area_id) }}</dd></div>
        <div><dt>Type</dt><dd>{{ optionLabel(routeTypes, route.route_type) }}</dd></div>
        <div><dt>Difficulty</dt><dd>{{ route.difficulty_level }}</dd></div>
        <div><dt>Profile</dt><dd>{{ optionLabel(wallProfiles, route.wall_profile) }}</dd></div>
        <div><dt>Status</dt><dd :class="['route-status', `route-status-${route.route_status}`]">{{ optionLabel(routeStatuses, route.route_status) }}</dd></div>
      </dl>
    </template>
    <div v-else class="route-empty">
      <h1>Route not found</h1>
      <p>This route is not in the catalogue. Return to the list to choose another climb.</p>
    </div>
  </main>
</template>
