<script>
import { apiBaseUrl } from "../api";

const apiUrl = `${apiBaseUrl}/logbook`;
const emptyAttempt = () => ({
  route_id: "",
  attempt_datetime: "",
  result: "",
  duration_seconds: "",
  perceived_difficulty: "",
  notes: "",
});

export default {
  name: "LogbookRecordView",
  data() {
    return {
      routes: [],
      areas: [],
      attempt: null,
      loading: true,
      saving: false,
      errorMessage: "",
      form: emptyAttempt(),
    };
  },
  computed: {
    isNew() {
      return this.$route.name === "attempt-new";
    },
    isEditing() {
      return this.$route.name === "attempt-edit";
    },
    isForm() {
      return this.isNew || this.isEditing;
    },
    recordLocation() {
      return [this.$route.name, this.$route.params.id];
    },
  },
  methods: {
    findRoute(routeId) {
      return this.routes.find((route) => route.route_id === routeId);
    },
    areaForRoute(routeId) {
      return this.areas.find((area) => area.area_id === this.findRoute(routeId)?.area_id);
    },
    // datetime-local needs local time without the UTC suffix returned by MySQL.
    localDatetime(value) {
      const date = new Date(value.replace(" ", "T"));
      const pad = (number) => String(number).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
        date.getHours()
      )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    },
    async refreshOneAttempt() {
      this.loading = true;
      this.errorMessage = "";
      this.attempt = null;
      Object.assign(this.form, emptyAttempt());
      // Ignore an earlier response if the visitor changes pages while it is loading.
      const currentPath = this.$route.path;
      const attemptId = this.$route.params.id;
      const creating = this.isNew;
      try {
        const loadedRoutes = await this.sendWebRequest(apiUrl + "/routes");
        const loadedAreas = await this.sendWebRequest(apiUrl + "/areas");
        const oneAttempt = creating ? null : await this.sendWebRequest(apiUrl + "/show/" + attemptId);
        if (this.$route.path !== currentPath) return;
        this.routes = loadedRoutes;
        this.areas = loadedAreas;
        this.attempt = oneAttempt || null;
        if (oneAttempt) {
          Object.assign(this.form, {
            route_id: String(oneAttempt.route_id),
            attempt_datetime: this.localDatetime(oneAttempt.attempt_datetime),
            result: oneAttempt.result,
            duration_seconds: oneAttempt.duration_seconds ?? "",
            perceived_difficulty: oneAttempt.perceived_difficulty ?? "",
            notes: oneAttempt.notes ?? "",
          });
        }
      } catch (error) {
        if (this.$route.path !== currentPath) return;
        this.errorMessage = "Could not load this attempt. Check that the backend is running.";
        console.error(error);
      } finally {
        if (this.$route.path === currentPath) this.loading = false;
      }
    },
    async sendEditRequest() {
      if (this.saving) return;
      this.saving = true;
      this.errorMessage = "";
      try {
        const values = {
          route_id: Number(this.form.route_id),
          attempt_datetime: this.form.attempt_datetime.replace("T", " "),
          result: this.form.result,
          duration_seconds: this.form.duration_seconds === "" ? null : Number(this.form.duration_seconds),
          perceived_difficulty:
            this.form.perceived_difficulty === "" ? null : Number(this.form.perceived_difficulty),
          notes: this.form.notes === "" ? null : this.form.notes,
        };
        let url = apiUrl + "/add";
        if (!this.isNew) {
          url = apiUrl + "/update/" + this.$route.params.id;
          values.user_id = this.attempt.user_id; // Add the existing owner ID of the attempt to the JSON body
        }
        await this.sendWebRequest(url, "POST", values);
        await this.$router.push({
          name: "logbook-list",
        });
      } catch (error) {
        this.errorMessage = "Could not save this attempt. Please check the values and try again.";
        console.error(error);
      } finally {
        this.saving = false;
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
    formatDate(value) {
      return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(new Date(value.replace(" ", "T")));
    },
  },
  watch: { recordLocation: { handler: "refreshOneAttempt", immediate: true } },
};
</script>

<template>
  <main class="content-page">
    <RouterLink class="back-link" :to="{ name: 'logbook-list' }">&larr; Back to my logbook</RouterLink>
    <p v-if="loading" role="status">Loading attempt…</p>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <template v-if="!loading && (isNew || attempt)">
      <div class="page-heading">
        <div><h1>{{ isNew ? "Add attempt" : isEditing ? "Edit attempt" : findRoute(attempt.route_id)?.route_name }}</h1><p class="page-subtitle">{{ isForm ? "Enter your attempt details below." : "Attempt datasheet" }}</p></div>
        <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'attempt-edit', params: { id: attempt.attempt_id } }">Edit attempt</RouterLink>
      </div>

      <form v-if="isForm" class="record-panel" @submit.prevent="sendEditRequest">
        <div class="form-grid">
          <label><span>Route</span><select v-model="form.route_id" required><option disabled value="">Select a route</option><option v-for="route in routes" :key="route.route_id" :value="String(route.route_id)">{{ route.route_name }}</option></select></label>
          <label><span>Date and time</span><input v-model="form.attempt_datetime" type="datetime-local" step="1" required /></label>
          <label><span>Result</span><select v-model="form.result" required><option disabled value="">Select a result</option><option value="completed">Completed</option><option value="failed">Failed</option></select></label>
          <label><span>Duration (seconds)</span><input v-model="form.duration_seconds" type="number" min="0" /></label>
          <label><span>Perceived difficulty (1–5)</span><input v-model="form.perceived_difficulty" type="number" min="1" max="5" /></label>
          <label><span>Notes</span><input v-model="form.notes" type="text" maxlength="255" /></label>
        </div>
        <div class="record-actions button-group"><RouterLink class="action-button action-button-outline" :to="{ name: 'logbook-list' }">Cancel</RouterLink><button class="action-button action-button-primary" type="submit" :disabled="loading || saving">{{ saving ? "Saving…" : "Submit" }}</button></div>
      </form>

      <dl v-else class="record-panel record-datasheet">
        <div><dt>Route</dt><dd>{{ findRoute(attempt.route_id)?.route_name }}</dd></div>
        <div><dt>Climbing area</dt><dd>{{ areaForRoute(attempt.route_id)?.area_name }}</dd></div>
        <div><dt>Date</dt><dd>{{ formatDate(attempt.attempt_datetime) }}</dd></div>
        <div><dt>Result</dt><dd>{{ attempt.result === "completed" ? "Completed" : "Failed" }}</dd></div>
        <div><dt>Duration</dt><dd>{{ attempt.duration_seconds != null ? `${attempt.duration_seconds} seconds` : "—" }}</dd></div>
        <div><dt>Perceived difficulty</dt><dd>{{ attempt.perceived_difficulty == null ? "—" : `${attempt.perceived_difficulty}/5` }}</dd></div>
        <div><dt>Notes</dt><dd>{{ attempt.notes || "—" }}</dd></div>
      </dl>
    </template>
    <div v-if="!loading && !errorMessage && !isNew && !attempt" class="content-empty"><h1>Attempt not found</h1><p>Return to your logbook to choose another attempt.</p></div>
  </main>
</template>
