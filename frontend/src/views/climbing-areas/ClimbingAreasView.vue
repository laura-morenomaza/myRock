<script>
import { apiBaseUrl, isAdministrator } from "../../api";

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
      const search = this.filters.name.trim().toLowerCase();

      return this.areas.filter((area) => {
        const matchesName = area.area_name.toLowerCase().includes(search);
        const matchesAddress = area.address.toLowerCase().includes(search);
        const matchesType = !this.filters.type || area.area_type === this.filters.type;
        const matchesCountry = !this.filters.country || area.country === this.filters.country;

        return (matchesName || matchesAddress) && matchesType && matchesCountry;
      });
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
  <div>
    <div class="page-heading">
      <div>
        <h1>Climbing Areas</h1>
        <p class="page-subtitle">Discover indoor gyms and outdoor climbing areas around the world.</p>
      </div>
      <RouterLink v-if="canManage" class="action-button action-button-primary" :to="{ name: 'area-new' }">+ Add climbing area</RouterLink>
    </div>

    <div class="filter-panel">
      <div class="filter-grid" role="group" aria-label="Filter climbing areas">
        <label class="filter-field"><span>Name or address</span><input v-model="filters.name" type="search" placeholder="Search climbing areas" /></label>
        <label class="filter-field"><span>Type</span><select v-model="filters.type"><option value="">All types</option><option value="indoor">Indoor gym</option><option value="outdoor">Outdoor area</option></select></label>
        <label class="filter-field"><span>Country</span><select v-model="filters.country"><option value="">All countries</option><option v-for="country in countries" :key="country" :value="country">{{ country }}</option></select></label>
      </div>
      <div class="list-toolbar">
        <p role="status">{{ areas.length }} climbing areas &middot; showing {{ visibleAreas.length }}</p>
        <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
      </div>
    </div>

    <p v-if="loading" role="status">Loading climbing areas…</p>
    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <p v-if="deleteError" role="alert">{{ deleteError }}</p>
    <p v-if="deleteMessage" role="status">{{ deleteMessage }}</p>

    <div class="cards">
      <article v-for="area in visibleAreas" :key="area.area_id" class="panel area-card">
        <p class="status-label">{{ area.area_type === "indoor" ? "Indoor gym" : "Outdoor area" }}</p>
        <h2>{{ area.area_name }}</h2>
        <p>{{ area.address }}</p>
        <p>{{ area.city }}, {{ area.country }}</p>
        <p>Active routes: {{ area.available_routes }}</p>
        <div class="row-actions">
          <RouterLink :to="{ name: 'area-show', params: { id: area.area_id } }">Show</RouterLink>
          <RouterLink v-if="canManage" :to="{ name: 'area-edit', params: { id: area.area_id } }">Edit</RouterLink>
          <button
            v-if="canManage"
            type="button"
            class="danger-action"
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
  </div>
</template>


<style scoped>
.cards {
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}

.area-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  overflow-wrap: anywhere;
}

.area-card h2 { margin-block: 0.3rem; }
.area-card .row-actions { margin-top: auto; }
.delete-note { color: var(--muted); font-size: var(--text-small); }
.content-empty { margin-top: 1rem; }
</style>
