<script setup>
import { computed, reactive, watch } from "vue";
import { useRoute } from "vue-router";
import data from "../../../data/database.json";

const page = useRoute();
const attempts = data.ClimbingAttempt.filter((attempt) => attempt.user_id === 6);
const routes = data.Route;
const areas = data.ClimbingArea;
const findAttempt = (attemptId) => attempts.find((attempt) => String(attempt.attempt_id) === String(attemptId));
const findRoute = (routeId) => routes.find((route) => route.route_id === routeId);
const areaForRoute = (routeId) => areas.find((area) => area.area_id === findRoute(routeId)?.area_id);
const isNew = computed(() => page.name === "attempt-new");
const isEditing = computed(() => page.name === "attempt-edit");
const isForm = computed(() => isNew.value || isEditing.value);
const attempt = computed(() => isNew.value ? null : findAttempt(page.params.id));
const emptyAttempt = () => ({ route_id: "", attempt_datetime: "", result: "", duration_seconds: "", perceived_difficulty: "", notes: "" });
const form = reactive(emptyAttempt());

watch(() => [page.name, page.params.id], () => {
  const values = attempt.value ?? {};
  Object.assign(form, emptyAttempt(), values, {
    route_id: values.route_id ? String(values.route_id) : "",
    attempt_datetime: values.attempt_datetime?.replace(" ", "T") ?? "",
  });
}, { immediate: true });

function formatDate(value) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" }).format(new Date(value.replace(" ", "T")));
}
</script>

<template>
  <main class="route-page">
    <RouterLink class="route-back" :to="{ name: 'logbook-list' }">&larr; Back to my logbook</RouterLink>
    <template v-if="isNew || attempt">
      <div class="route-heading">
        <div><h1>{{ isNew ? "Add attempt" : isEditing ? "Edit attempt" : findRoute(attempt.route_id)?.route_name }}</h1><p class="route-subtitle">{{ isForm ? "Enter your attempt details below." : "Attempt datasheet" }}</p></div>
        <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'attempt-edit', params: { id: attempt.attempt_id } }">Edit attempt</RouterLink>
      </div>

      <form v-if="isForm" class="route-record" @submit.prevent>
        <div class="route-form-grid">
          <label><span>Route</span><select v-model="form.route_id" required><option disabled value="">Select a route</option><option v-for="route in routes" :key="route.route_id" :value="String(route.route_id)">{{ route.route_name }}</option></select></label>
          <label><span>Date and time</span><input v-model="form.attempt_datetime" type="datetime-local" required /></label>
          <label><span>Result</span><select v-model="form.result" required><option disabled value="">Select a result</option><option value="completed">Completed</option><option value="failed">Failed</option></select></label>
          <label><span>Duration (seconds)</span><input v-model="form.duration_seconds" type="number" min="0" /></label>
          <label><span>Perceived difficulty (1–5)</span><input v-model="form.perceived_difficulty" type="number" min="1" max="5" required /></label>
          <label><span>Notes</span><input v-model="form.notes" type="text" /></label>
        </div>
        <div class="route-form-actions button-group"><RouterLink class="action-button action-button-outline" :to="{ name: 'logbook-list' }">Cancel</RouterLink><button class="action-button action-button-primary" type="submit">Submit</button></div>
      </form>

      <dl v-else class="route-record route-datasheet">
        <div><dt>Route</dt><dd>{{ findRoute(attempt.route_id)?.route_name }}</dd></div>
        <div><dt>Climbing area</dt><dd>{{ areaForRoute(attempt.route_id)?.area_name }}</dd></div>
        <div><dt>Date</dt><dd>{{ formatDate(attempt.attempt_datetime) }}</dd></div>
        <div><dt>Result</dt><dd>{{ attempt.result === "completed" ? "Completed" : "Failed" }}</dd></div>
        <div><dt>Duration</dt><dd>{{ attempt.duration_seconds ? `${attempt.duration_seconds} seconds` : "—" }}</dd></div>
        <div><dt>Perceived difficulty</dt><dd>{{ attempt.perceived_difficulty }}/5</dd></div>
        <div><dt>Notes</dt><dd>{{ attempt.notes || "—" }}</dd></div>
      </dl>
    </template>
    <div v-else class="route-empty"><h1>Attempt not found</h1><p>Return to your logbook to choose another attempt.</p></div>
  </main>
</template>
