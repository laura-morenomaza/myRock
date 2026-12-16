<script>
import { apiBaseUrl, isAdministrator } from "../api";

const apiUrl = `${apiBaseUrl}/climbing-areas`;

export default {
  name: "ClimbingAreasView",
  data() {
    return {
      areas: [],
      loading: true,
      loadError: "",
      deletingId: null,
      deleteError: "",
      deleteMessage: "",
      filters: {
        name: "",
        type: "",
        country: "",
      },
    };
  },
  computed: {
    canManage() {
      return isAdministrator.value;
    },
    countries() {
      return [...new Set(this.areas.map((area) => area.country))].sort();
    },
    visibleAreas() {
      const searchedName = this.filters.name.trim().toLocaleLowerCase();
      return this.areas.filter(
        (area) =>
          area.area_name.toLocaleLowerCase().includes(searchedName) &&
          (!this.filters.type || area.area_type === this.filters.type) &&
          (!this.filters.country || area.country === this.filters.country)
      );
    },
  },
  methods: {
    async getAllData() {
      this.loading = true;
      this.loadError = "";
      try {
        var climbingAreas = await this.sendWebRequest(apiUrl + "/list");
        if (!Array.isArray(climbingAreas)) {
          throw new Error("The server returned an unexpected climbing areas response.");
        }
        this.areas = climbingAreas;
      } catch (error) {
        this.loadError =
          "Could not load climbing areas. Check that the backend is running and try refreshing the page.";
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    showDeleteBlocked(area) {
      window.alert(
        `${area.area_name} cannot be deleted while it has linked routes or equipment. Remove or reassign them first.`
      );
    },
    async sendDelRequest(area) {
      if (this.deletingId !== null) return;
      if (area.has_dependencies) {
        this.showDeleteBlocked(area);
        return;
      }
      if (!window.confirm(`Delete ${area.area_name}?`)) return;
      this.deletingId = area.area_id;
      this.deleteError = "";
      this.deleteMessage = "";
      try {
        await this.sendWebRequest(apiUrl + "/delete/" + area.area_id, "DELETE");
        this.deleteMessage = `${area.area_name} was deleted.`;
        await this.getAllData();
      } catch (error) {
        if (error.status === 409) {
          area.has_dependencies = true;
          this.showDeleteBlocked(area);
          return;
        }
        this.deleteError = error.message || "Could not delete this climbing area.";
      } finally {
        this.deletingId = null;
      }
    },
    resetFilters() {
      this.filters.name = "";
      this.filters.type = "";
      this.filters.country = "";
    },
    async sendWebRequest(url, methodParam = "GET", bodyObjParam = null, signal = undefined) {
      const response = await fetch(url, {
        credentials: "include",
        method: methodParam,
        body: bodyObjParam == null ? null : JSON.stringify(bodyObjParam),
        signal: signal,
      });
      if (response.status === 204) return;
      const result = await response.json();
      if (!response.ok) {
        const error = new Error(result.error || `Response status: ${response.status}`);
        error.status = response.status;
        throw error;
      }
      console.log("<FETCH>");
      console.log(result);
      console.log("</FETCH>");
      return result;
    },
  },
  mounted() {
    this.getAllData();
  },
};
</script>

<template>
  <main class="content-page">
    <div class="page-heading">
      <div>
        <h1>Climbing Areas</h1>
        <p class="page-subtitle">Discover indoor gyms and outdoor climbing areas around the world.</p>
      </div>
      <RouterLink v-if="canManage" class="action-button action-button-outline" :to="{ name: 'area-new' }">+ Add climbing area</RouterLink>
    </div>

    <div class="filter-grid area-filter-grid" aria-label="Filter climbing areas">
      <label class="filter-field"><span class="sr-only">Name</span><input v-model="filters.name" type="search" placeholder="Search by name" /></label>
      <label class="filter-field select-field"><span class="sr-only">Type</span><select v-model="filters.type"><option value="">All types</option><option value="indoor">Indoor gym</option><option value="outdoor">Outdoor area</option></select></label>
      <label class="filter-field select-field"><span class="sr-only">Country</span><select v-model="filters.country"><option value="">All countries</option><option v-for="country in countries" :key="country" :value="country">{{ country }}</option></select></label>
    </div>

    <div class="list-toolbar">
      <p role="status">{{ areas.length }} climbing areas &middot; showing {{ visibleAreas.length }}</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>

    <p v-if="loading" role="status">Loading climbing areas…</p>
    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <p v-if="deleteError" role="alert">{{ deleteError }}</p>
    <p v-if="deleteMessage" role="status">{{ deleteMessage }}</p>

    <div class="cards">
      <article v-for="area in visibleAreas" :key="area.area_id" class="card">
        <p class="type">{{ area.area_type === "indoor" ? "INDOOR GYM" : "OUTDOOR AREA" }}</p>
        <h2>{{ area.area_name }}</h2>
        <p>{{ area.address }}</p>
        <p>{{ area.city }}, {{ area.country }}</p>
        <div class="row-actions">
          <RouterLink :to="{ name: 'area-show', params: { id: area.area_id } }">Show</RouterLink>
          <RouterLink v-if="canManage" :to="{ name: 'area-edit', params: { id: area.area_id } }">Edit</RouterLink>
          <button
            v-if="canManage"
            type="button"
            :aria-label="`Delete ${area.area_name}`"
            :aria-describedby="area.has_dependencies ? `delete-note-${area.area_id}` : undefined"
            :disabled="deletingId !== null"
            @click="sendDelRequest(area)"
          >{{ deletingId === area.area_id ? "Deleting…" : "Delete" }}</button>
        </div>
        <p v-if="canManage && area.has_dependencies" :id="`delete-note-${area.area_id}`" class="delete-note">
          Remove or reassign linked routes and equipment before deleting this area.
        </p>
      </article>
    </div>

    <div v-if="!loading && !loadError && visibleAreas.length === 0" class="content-empty">
      <strong>No climbing areas found</strong>
      <p>Try different filters or reset them.</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>
  </main>
</template>

<style scoped>
.area-filter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 230px;
  padding: 22px;
  border: 1px solid #d6ded6;
  border-radius: 18px;
  font-size: 14px;
}
.card h2 { font-size: 20px; }
.type { font-size: 12px; color: #6a726a; }
.row-actions { margin-top: auto; padding-top: 8px; }
.row-actions button:disabled { color: #6a726a; cursor: not-allowed; text-decoration: none; }
.delete-note { color: #4a554a; font-size: 13px; }
@media (max-width: 900px) { .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 650px) { .area-filter-grid, .cards { grid-template-columns: 1fr; } }
</style>
