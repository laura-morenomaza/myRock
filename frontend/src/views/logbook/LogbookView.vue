<script>
import { apiBaseUrl } from "../../api";
import indoorThumbnail from "../../assets/images/logbook-indoor.png";
import outdoorThumbnail from "../../assets/images/logbook-outdoor.png";

const apiUrl = `${apiBaseUrl}/logbook`;

export default {
  name: "LogbookView",
  data() {
    return {
      indoorThumbnail,
      outdoorThumbnail,
      attempts: [],
      routes: [],
      areas: [],
      loading: true,
      errorMessage: "",
      deletingId: null,
      filters: {
        route: "",
        area: "",
        result: "",
      },
    };
  },
  computed: {
    completedAttempts() {
      return this.attempts.filter((attempt) => attempt.result === "completed");
    },
    completedRoutes() {
      return new Set(this.completedAttempts.map((attempt) => attempt.route_id)).size;
    },
    successRate() {
      return this.attempts.length ? Math.round((this.completedAttempts.length / this.attempts.length) * 100) : 0;
    },
    visibleAttempts() {
      return this.attempts
        .filter((attempt) => !this.filters.route || String(attempt.route_id) === this.filters.route)
        .filter(
          (attempt) =>
            !this.filters.area || String(this.areaForRoute(attempt.route_id)?.area_id) === this.filters.area
        )
        .filter((attempt) => !this.filters.result || attempt.result === this.filters.result)
        .sort((a, b) => Date.parse(b.attempt_datetime.replace(" ", "T")) - Date.parse(a.attempt_datetime.replace(" ", "T")));
    },
  },
  methods: {
    findRoute(routeId) {
      return this.routes.find((route) => route.route_id === routeId);
    },
    areaForRoute(routeId) {
      const route = this.findRoute(routeId);
      return this.areas.find((area) => area.area_id === route?.area_id);
    },
    resetFilters() {
      this.filters.route = "";
      this.filters.area = "";
      this.filters.result = "";
    },
    formatDate(value) {
      return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
      }).format(new Date(value.replace(" ", "T")));
    },
    async getAllData() {
      this.loading = true;
      this.errorMessage = "";
      try {
        this.routes = await this.sendWebRequest(apiUrl + "/routes");
        this.areas = await this.sendWebRequest(apiUrl + "/areas");
        this.attempts = await this.sendWebRequest(apiUrl + "/me");
      } catch (error) {
        this.errorMessage = "Could not load the logbook. Check that the backend is running.";
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    async sendDelRequest(attemptId) {
      if (this.deletingId !== null) return;
      this.deletingId = attemptId;
      this.errorMessage = "";
      try {
        await this.sendWebRequest(apiUrl + "/del/" + attemptId, "DELETE");
        await this.getAllData();
      } catch (error) {
        this.errorMessage = "Could not delete this attempt. Please try again.";
        console.error(error);
      } finally {
        this.deletingId = null;
      }
    },
    async sendWebRequest(url, methodParam = "GET", bodyObjParam = null) {
      const response = await fetch(url, {
        credentials: "include",
        method: methodParam,
        body: bodyObjParam == null ? null : JSON.stringify(bodyObjParam),
      });
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const result = await response.json();
      console.log(result);
      return result;
    },
  },
  mounted() {
    this.getAllData();
  },
};
</script>

<template>
  <div class="logbook-page">
    <div class="page-heading">
      <div>
        <h1>My Logbook</h1>
        <p class="page-subtitle">Your climbing activity at a glance.</p>
      </div>
      <RouterLink class="action-button action-button-primary" :to="{ name: 'attempt-new' }">+ Record attempt</RouterLink>
    </div>

    <dl class="logbook-statistics" aria-label="Climbing statistics">
      <div class="stat-card">
        <dt>Total attempts</dt>
        <dd>{{ attempts.length }}</dd>
      </div>
      <div class="stat-card">
        <dt>Completed routes</dt>
        <dd>{{ completedRoutes }}</dd>
      </div>
      <div class="stat-card">
        <dt>Success rate</dt>
        <dd>{{ successRate }}%</dd>
      </div>
    </dl>

    <h2 id="recent-attempts-title">Recent Climbing Attempts</h2>

    <div class="filter-panel">
      <div class="filter-grid" role="group" aria-label="Filter logbook">
        <label class="filter-field"><span>Route</span><select v-model="filters.route"><option value="">All routes</option><option v-for="route in routes" :key="route.route_id" :value="String(route.route_id)">{{ route.route_name }}</option></select></label>
        <label class="filter-field"><span>Climbing area</span><select v-model="filters.area"><option value="">All climbing areas</option><option v-for="area in areas" :key="area.area_id" :value="String(area.area_id)">{{ area.area_name }}</option></select></label>
        <label class="filter-field"><span>Result</span><select v-model="filters.result"><option value="">All results</option><option value="completed">Completed</option><option value="failed">Failed</option></select></label>
      </div>
      <div class="list-toolbar">
        <p role="status">{{ attempts.length }} attempts &middot; showing {{ visibleAttempts.length }}</p>
        <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
      </div>
    </div>

    <p v-if="loading" role="status">Loading attempts…</p>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

    <ul class="attempt-list" aria-labelledby="recent-attempts-title">
      <li v-for="attempt in visibleAttempts" :key="attempt.attempt_id" class="panel attempt-card">
        <img
          class="attempt-thumbnail"
          :src="areaForRoute(attempt.route_id)?.area_type === 'outdoor' ? outdoorThumbnail : indoorThumbnail"
          alt=""
          width="48"
          height="48"
        />
        <div class="attempt-copy">
          <h3>{{ findRoute(attempt.route_id)?.route_name ?? 'Unknown route' }}</h3>
          <p>
            {{ areaForRoute(attempt.route_id)?.area_name ?? 'Unknown area' }}
            &middot;
            <time :datetime="attempt.attempt_datetime.replace(' ', 'T')">{{ formatDate(attempt.attempt_datetime) }}</time>
          </p>
        </div>
        <p class="attempt-result status-label" :class="`result-${attempt.result}`">
          {{ attempt.result === "completed" ? "Completed" : "Failed" }}
        </p>
        <div class="row-actions">
          <RouterLink :to="{ name: 'attempt-show', params: { id: attempt.attempt_id } }" :aria-label="`Show attempt on ${findRoute(attempt.route_id)?.route_name}`">Show</RouterLink>
          <RouterLink :to="{ name: 'attempt-edit', params: { id: attempt.attempt_id } }" :aria-label="`Edit attempt on ${findRoute(attempt.route_id)?.route_name}`">Edit</RouterLink>
          <button type="button" class="danger-action" :disabled="deletingId !== null" @click="sendDelRequest(attempt.attempt_id)" :aria-label="`Delete attempt on ${findRoute(attempt.route_id)?.route_name}`">{{ deletingId === attempt.attempt_id ? "Deleting…" : "Delete" }}</button>
        </div>
      </li>
    </ul>
    <div v-if="!loading && !errorMessage && visibleAttempts.length === 0" class="content-empty">
      <strong>No attempts found</strong>
      <p>Try different filters or record your next attempt.</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>
  </div>
</template>


<style scoped>
.logbook-statistics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--gap);
  margin-bottom: var(--section-gap);
}

.stat-card {
  display: flex;
  flex-direction: column-reverse;
  justify-content: center;
  padding: clamp(0.55rem, 2vw, 1.25rem);
  border-radius: var(--radius-panel);
  color: var(--ink);
  background: var(--surface-muted);
  overflow-wrap: anywhere;
}

.stat-card dt { font-size: var(--text-small); }
.stat-card dd { margin: 0; font-size: clamp(1.4rem, 3.5vw, 2.25rem); font-weight: 800; }

.logbook-page h2 { margin-bottom: 0.75rem; }

.attempt-list {
  display: grid;
  gap: var(--gap);
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

.attempt-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--gap);
  padding-block: 0.75rem;
}

.attempt-thumbnail {
  width: 3rem;
  height: 3rem;
  border-radius: var(--radius-control);
  object-fit: cover;
}

.attempt-copy p {
  margin-top: 0.3rem;
  color: var(--muted);
  overflow-wrap: anywhere;
}

@media (max-width: 42rem) {
  .attempt-card { grid-template-columns: auto minmax(0, 1fr); }
  .attempt-result { grid-column: 2; justify-self: start; }
  .attempt-card .row-actions { grid-column: 2; }
}
.content-empty { margin-top: 1rem; }
</style>
