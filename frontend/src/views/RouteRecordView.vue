<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  requestCatalogue, routeTypes, wallProfiles, routeStatuses, optionLabel,
} from "../data/routes";

const page = useRoute();
const router = useRouter();
const isNew = computed(() => page.name === "route-new");
const isForm = computed(() => isNew.value || page.name === "route-edit");
const route = ref(null);
const areas = ref([]);
const loading = ref(false);
const loadError = ref("");
const saving = ref(false);
const saveError = ref("");
const emptyRoute = () => ({
  route_name: "", area_id: "", route_type: "", difficulty_level: "", wall_profile: "", route_status: "",
});
const form = reactive(emptyRoute());

watch(() => [page.name, page.params.id], async ([name, id], _, onCleanup) => {
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  const options = { signal: controller.signal };
  route.value = null;
  areas.value = [];
  loading.value = true;
  loadError.value = "";
  saveError.value = "";
  Object.assign(form, emptyRoute());

  try {
    const [record, climbingAreas] = await Promise.all([
      name === "route-new" ? null : requestCatalogue(`/routes/show/${encodeURIComponent(id)}`, options),
      isForm.value ? requestCatalogue("/climbing-areas/list", options) : [],
    ]);
    if (controller.signal.aborted) return;
    route.value = record;
    areas.value = climbingAreas;
    if (record) for (const field of Object.keys(form)) form[field] = record[field];
  } catch (error) {
    if (!controller.signal.aborted && error.status !== 404) loadError.value = "Could not load the route details.";
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}, { immediate: true });

async function saveRoute() {
  if (saving.value) return;
  const currentPage = router.currentRoute.value;
  const path = isNew.value ? "/routes/create" : `/routes/update/${encodeURIComponent(page.params.id)}`;
  saving.value = true;
  saveError.value = "";
  try {
    const result = await requestCatalogue(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (router.currentRoute.value === currentPage) {
      await router.push({ name: "route-show", params: { id: result.routeId ?? currentPage.params.id } });
    }
  } catch (error) {
    if (router.currentRoute.value === currentPage) {
      saveError.value = error.status ? error.message : "Could not save the route. Try again.";
    }
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <main class="content-page">
    <RouterLink class="back-link" :to="{ name: 'routes-list' }">&larr; Back to routes</RouterLink>
    <p v-if="loading" role="status">Loading route details…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>
    <template v-else-if="isNew || route">
      <div class="page-heading">
        <div>
          <h1>{{ isNew ? 'Add route' : isForm ? 'Edit route' : route.route_name }}</h1>
          <p class="page-subtitle">{{ isForm ? 'Enter the route details below.' : 'Route datasheet' }}</p>
        </div>
        <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'route-edit', params: { id: route.route_id } }">Edit route</RouterLink>
      </div>

      <form v-if="isForm" class="record-panel" aria-label="Route details" @submit.prevent="saveRoute">
        <p v-if="areas.length === 0" role="status">Add a climbing area before saving a route.</p>
        <div class="form-grid">
          <label>
            <span>Name</span>
            <input v-model.trim="form.route_name" type="text" maxlength="80" required />
          </label>
          <label>
            <span>Climbing area</span>
            <select v-model="form.area_id" required>
              <option disabled value="">Select a climbing area</option>
              <option v-for="area in areas" :key="area.area_id" :value="area.area_id">{{ area.area_name }}</option>
            </select>
          </label>
          <label>
            <span>Type</span>
            <select v-model="form.route_type" required>
              <option disabled value="">Select a type</option>
              <option v-for="option in routeTypes" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <label>
            <span>Difficulty</span>
            <input v-model.trim="form.difficulty_level" type="text" maxlength="20" required />
          </label>
          <label>
            <span>Profile</span>
            <select v-model="form.wall_profile" required>
              <option disabled value="">Select a profile</option>
              <option v-for="option in wallProfiles" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <label>
            <span>Status</span>
            <select v-model="form.route_status" required>
              <option disabled value="">Select a status</option>
              <option v-for="option in routeStatuses" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
        </div>
        <p v-if="saveError" role="alert">{{ saveError }}</p>
        <div class="record-actions button-group">
          <RouterLink class="action-button action-button-outline" :to="{ name: 'routes-list' }">Cancel</RouterLink>
          <button type="submit" class="action-button action-button-primary" :disabled="saving || areas.length === 0">{{ saving ? 'Saving…' : 'Submit' }}</button>
        </div>
      </form>

      <dl v-else class="record-panel record-datasheet">
        <div><dt>Route ID</dt><dd>{{ route.route_id }}</dd></div>
        <div><dt>Name</dt><dd>{{ route.route_name }}</dd></div>
        <div><dt>Climbing area</dt><dd>{{ route.area_name }}</dd></div>
        <div><dt>Type</dt><dd>{{ optionLabel(routeTypes, route.route_type) }}</dd></div>
        <div><dt>Difficulty</dt><dd>{{ route.difficulty_level }}</dd></div>
        <div><dt>Profile</dt><dd>{{ optionLabel(wallProfiles, route.wall_profile) }}</dd></div>
        <div><dt>Status</dt><dd :class="['route-status', `route-status-${route.route_status}`]">{{ optionLabel(routeStatuses, route.route_status) }}</dd></div>
      </dl>
    </template>
    <div v-else class="content-empty">
      <h1>Route not found</h1>
      <p>This route is not in the catalogue. Return to the list to choose another climb.</p>
    </div>
  </main>
</template>
