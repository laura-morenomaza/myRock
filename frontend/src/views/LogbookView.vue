<script setup>
import { apiBaseUrl } from "../api";
  import { computed, reactive, ref, onMounted } from "vue";

  import indoorThumbnail from "../assets/images/logbook-indoor.png";
  import outdoorThumbnail from "../assets/images/logbook-outdoor.png";

  const attempts = ref([]);
  const apiUrl = `${apiBaseUrl}/logbook`;
  // Temporary account until login is connected.
  const userId = 2;
  const routes = ref([]);
  const areas = ref([]);
  const loading = ref(true);
  const errorMessage = ref("");
  const deletingId = ref(null);

  const completedAttempts = computed(() =>
      attempts.value.filter((attempt) => attempt.result === "completed")
  );

  const completedRoutes = computed(() =>
      new Set(completedAttempts.value.map((attempt) => attempt.route_id)).size
  );

  const successRate = computed(() =>
      attempts.value.length
          ? Math.round(completedAttempts.value.length / attempts.value.length * 100)
          : 0
  );

  // Find a route with the corresponding ID.
  function findRoute(routeId) {
    return routes.value.find((route) => route.route_id === routeId);
  }

  function areaForRoute(routeId) {
    const route = findRoute(routeId);
    return areas.value.find((area) => area.area_id === route?.area_id);
  }

  const filters = reactive({ route: "", area: "", result: "" });
  const visibleAttempts = computed(() => attempts.value
    .filter((attempt) => !filters.route || String(attempt.route_id) === filters.route)
    .filter((attempt) => !filters.area || String(areaForRoute(attempt.route_id)?.area_id) === filters.area)
    .filter((attempt) => !filters.result || attempt.result === filters.result)
    .sort((a, b) => b.attempt_datetime.localeCompare(a.attempt_datetime))
  );

  function resetFilters() {
    filters.route = "";
    filters.area = "";
    filters.result = "";
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" })
      .format(new Date(value.replace(" ", "T")));
  }

  async function getAllData() {
    loading.value = true;
    errorMessage.value = "";
    try {
      routes.value = await sendWebRequest(apiUrl + "/routes");
      areas.value = await sendWebRequest(apiUrl + "/areas");
      attempts.value = await sendWebRequest(apiUrl + "/user/" + userId);
    } catch (error) {
      errorMessage.value = "Could not load the logbook. Check that the backend is running.";
      console.error(error);
    } finally {
      loading.value = false;
    }
  }

  async function sendDelRequest(attemptId) {
    if (deletingId.value !== null) return;
    deletingId.value = attemptId;
    errorMessage.value = "";
    try {
      await sendWebRequest(apiUrl + "/del/" + attemptId);
      await getAllData();
    } catch (error) {
      errorMessage.value = "Could not delete this attempt. Please try again.";
      console.error(error);
    } finally {
      deletingId.value = null;
    }
  }

async function sendWebRequest(url, methodParam = "GET", bodyObjParam = null) {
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
}

  onMounted(getAllData);

</script>

<template>
  <main class="content-page logbook-page">
    <div class="page-heading">
      <div>
        <h1>My Logbook</h1>
        <p class="page-subtitle">Your climbing activity at a glance.</p>
      </div>
      <RouterLink class="action-button action-button-primary record-attempt" :to="{ name: 'attempt-new' }">+ Record attempt</RouterLink>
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

    <div class="filter-grid logbook-filter-grid" aria-label="Filter logbook">
      <label class="filter-field select-field"><span class="sr-only">Route</span><select v-model="filters.route"><option value="">All routes</option><option v-for="route in routes" :key="route.route_id" :value="String(route.route_id)">{{ route.route_name }}</option></select></label>
      <label class="filter-field select-field"><span class="sr-only">Climbing area</span><select v-model="filters.area"><option value="">All climbing areas</option><option v-for="area in areas" :key="area.area_id" :value="String(area.area_id)">{{ area.area_name }}</option></select></label>
      <label class="filter-field select-field"><span class="sr-only">Result</span><select v-model="filters.result"><option value="">All results</option><option value="completed">Completed</option><option value="failed">Failed</option></select></label>
    </div>

    <div class="list-toolbar">
      <p role="status">{{ attempts.length }} attempts &middot; showing {{ visibleAttempts.length }}</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>

    <p v-if="loading" role="status">Loading attempts…</p>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

    <ul class="attempt-list" aria-labelledby="recent-attempts-title">
      <li v-for="attempt in visibleAttempts" :key="attempt.attempt_id" class="attempt-card">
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
        <p class="attempt-result" :class="`result-${attempt.result}`">
          {{ attempt.result === "completed" ? "Completed" : "Failed" }}
        </p>
        <div class="row-actions attempt-actions">
          <RouterLink :to="{ name: 'attempt-show', params: { id: attempt.attempt_id } }" :aria-label="`Show attempt on ${findRoute(attempt.route_id)?.route_name}`">Show</RouterLink>
          <RouterLink :to="{ name: 'attempt-edit', params: { id: attempt.attempt_id } }" :aria-label="`Edit attempt on ${findRoute(attempt.route_id)?.route_name}`">Edit</RouterLink>
          <button type="button" :disabled="deletingId !== null" @click="sendDelRequest(attempt.attempt_id)" :aria-label="`Delete attempt on ${findRoute(attempt.route_id)?.route_name}`">{{ deletingId === attempt.attempt_id ? "Deleting…" : "Delete" }}</button>
        </div>
      </li>
    </ul>
    <div v-if="!loading && !errorMessage && visibleAttempts.length === 0" class="content-empty">
      <strong>No attempts found</strong>
      <p>Try different filters or record your next attempt.</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>
  </main>
</template>

<style scoped>
.logbook-page { padding-top: 24px; }
.logbook-page .page-heading { margin-bottom: 16px; }
.logbook-page h1 { font-size: 32px; font-weight: 800; line-height: 38px; letter-spacing: -0.32px; }
.logbook-page .page-subtitle { margin-top: 2px; font-size: 15px; line-height: 22px; }
.record-attempt { min-width: 166px; min-height: 44px; padding: 12px 24px; font-size: 14px; background: #f45625; }
.record-attempt:hover { background: #d93e12; }
.logbook-statistics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0 0 14px; }
.stat-card { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 68px; padding: 8px; border: 1px solid #d6ded6; border-radius: 12px; background: #f6f7f3; text-align: center; }
.stat-card dt { color: #6a726a; font-size: 12px; line-height: 16px; }
.stat-card dd { order: -1; margin: 0; font-size: 24px; font-weight: 800; line-height: 29px; }
.logbook-page h2 { margin-bottom: 12px; font-size: 22px; font-weight: 600; line-height: 28px; }
.logbook-filter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.logbook-filter-grid select { height: 40px; padding-left: 14px; font-size: 14px; border-radius: 12px; }
.logbook-filter-grid .select-field::after { top: 16px; }
.logbook-page .list-toolbar { margin: 6px 0; }
.logbook-page .list-toolbar p, .logbook-page .reset-button { font-size: 13px; }
.attempt-list { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }
.attempt-card { display: flex; align-items: center; gap: 16px; min-height: 58px; padding: 4px 16px; border: 1px solid #d6ded6; border-radius: 12px; background: white; }
.attempt-thumbnail { flex: 0 0 48px; width: 48px; height: 48px; border-radius: 8px; object-fit: cover; }
.attempt-copy { flex: 1; min-width: 0; }
.attempt-copy h3 { margin: 0 0 4px; font-size: 14px; font-weight: 500; line-height: 18px; overflow-wrap: anywhere; }
.attempt-copy p { color: #6a726a; font-size: 12px; line-height: 16px; }
.attempt-result { min-width: 96px; font-size: 14px; line-height: 18px; }
.result-completed { color: #f45625; }
.result-failed { color: #9b3925; }
.attempt-actions { font-size: 13px; }
@media (max-width: 650px) {
  .logbook-filter-grid { grid-template-columns: 1fr; }
  .attempt-card { flex-wrap: wrap; gap: 12px; padding: 12px; }
  .attempt-copy { flex-basis: calc(100% - 60px); }
  .attempt-result { margin-left: 60px; min-width: 0; }
  .attempt-actions { margin-left: auto; }
}
@media (max-width: 380px) {
  .logbook-statistics { gap: 8px; }
  .attempt-result { margin-left: 0; }
}
</style>
