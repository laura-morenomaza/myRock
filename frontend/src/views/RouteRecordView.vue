<script>
import { isAdministrator } from "../api";
import { requestCatalogue, routeTypes, wallProfiles, routeStatuses, optionLabel } from "../data/routes";

const emptyRoute = () => ({
  route_name: "",
  area_id: "",
  route_type: "",
  difficulty_level: "",
  wall_profile: "",
  route_status: "",
});

export default {
  name: "RouteRecordView",
  data() {
    return {
      routeTypes,
      wallProfiles,
      routeStatuses,
      route: null,
      areas: [],
      loading: false,
      loadError: "",
      saving: false,
      saveError: "",
      form: emptyRoute(),
    };
  },
  computed: {
    canManage() {
      return isAdministrator.value;
    },
    isNew() {
      return this.$route.name === "route-new";
    },
    isForm() {
      return this.isNew || this.$route.name === "route-edit";
    },
    recordLocation() {
      return [this.$route.name, this.$route.params.id];
    },
  },
  methods: {
    optionLabel,
    async saveRoute() {
      if (this.saving) return;
      const currentPage = this.$router.currentRoute.value;
      const path = this.isNew ? "/routes/create" : `/routes/update/${encodeURIComponent(this.$route.params.id)}`;
      this.saving = true;
      this.saveError = "";
      try {
        const result = await requestCatalogue(path, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(this.form),
        });
        if (this.$router.currentRoute.value === currentPage) {
          await this.$router.push({
            name: "route-show",
            params: {
              id: result.routeId ?? currentPage.params.id,
            },
          });
        }
      } catch (error) {
        if (this.$router.currentRoute.value === currentPage) {
          this.saveError = error.status ? error.message : "Could not save the route. Try again.";
        }
      } finally {
        this.saving = false;
      }
    },
    async refreshOneRoute([name, id], _, onCleanup) {
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      const options = {
        signal: controller.signal,
      };
      this.route = null;
      this.areas = [];
      this.loading = true;
      this.loadError = "";
      this.saveError = "";
      Object.assign(this.form, emptyRoute());
      try {
        const [record, climbingAreas] = await Promise.all([
          name === "route-new" ? null : requestCatalogue(`/routes/show/${encodeURIComponent(id)}`, options),
          this.isForm ? requestCatalogue("/logbook/areas", options) : [],
        ]);
        if (controller.signal.aborted) return;
        this.route = record;
        this.areas = climbingAreas;
        if (record) for (const field of Object.keys(this.form)) this.form[field] = record[field];
      } catch (error) {
        if (!controller.signal.aborted && error.status !== 404)
          this.loadError = "Could not load the route details.";
      } finally {
        if (!controller.signal.aborted) this.loading = false;
      }
    },
  },
  watch: {
    recordLocation: {
      handler: "refreshOneRoute",
      immediate: true,
    },
  },
};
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
        <RouterLink v-if="canManage && !isForm" class="action-button action-button-outline" :to="{ name: 'route-edit', params: { id: route.route_id } }">Edit route</RouterLink>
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
