<script setup>
import { apiBaseUrl } from "../api";
import { computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

const page = useRoute();
const router = useRouter();
const apiUrl = `${apiBaseUrl}/logbook`;
// Temporary account until login is connected.
const userId = 2;
const routes = ref([]);
const areas = ref([]);
const attempt = ref(null);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");
const findRoute = (routeId) => routes.value.find((route) => route.route_id === routeId);
const areaForRoute = (routeId) => areas.value.find((area) => area.area_id === findRoute(routeId)?.area_id);
const isNew = computed(() => page.name === "attempt-new");
const isEditing = computed(() => page.name === "attempt-edit");
const isForm = computed(() => isNew.value || isEditing.value);
const emptyAttempt = () => ({ route_id: "", attempt_datetime: "", result: "", duration_seconds: "", perceived_difficulty: "", notes: "" });
const form = reactive(emptyAttempt());

// datetime-local needs local time without the UTC suffix returned by MySQL.
function localDatetime(value) {
    const date = new Date(value.replace(" ", "T"));
    const pad = (number) => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

async function refreshOneAttempt() {
    loading.value = true;
    errorMessage.value = "";
    attempt.value = null;
    Object.assign(form, emptyAttempt());
    // Ignore an earlier response if the visitor changes pages while it is loading.
    const currentPath = page.path;
    const attemptId = page.params.id;
    const creating = isNew.value;
    try {
        const loadedRoutes = await sendWebRequest(apiUrl + "/routes");
        const loadedAreas = await sendWebRequest(apiUrl + "/areas");
        const oneAttempt = creating ? null : await sendWebRequest(apiUrl + "/show/" + attemptId);
        if (page.path !== currentPath) return;
        routes.value = loadedRoutes;
        areas.value = loadedAreas;
        attempt.value = oneAttempt || null;
        if (oneAttempt) {
            Object.assign(form, {
                route_id: String(oneAttempt.route_id),
                attempt_datetime: localDatetime(oneAttempt.attempt_datetime),
                result: oneAttempt.result,
                duration_seconds: oneAttempt.duration_seconds ?? "",
                perceived_difficulty: oneAttempt.perceived_difficulty ?? "",
                notes: oneAttempt.notes ?? "",
            });
        }
    } catch (error) {
        if (page.path !== currentPath) return;
        errorMessage.value = "Could not load this attempt. Check that the backend is running.";
        console.error(error);
    } finally {
        if (page.path === currentPath) loading.value = false;
    }
}

async function sendEditRequest() {
    if (saving.value) return;
    saving.value = true;
    errorMessage.value = "";
    try {
        const values = {
            user_id: isNew.value ? userId : attempt.value.user_id,
            route_id: Number(form.route_id),
            attempt_datetime: form.attempt_datetime.replace("T", " "),
            result: form.result,
            duration_seconds: form.duration_seconds === "" ? null : Number(form.duration_seconds),
            perceived_difficulty: form.perceived_difficulty === "" ? null : Number(form.perceived_difficulty),
            notes: form.notes === "" ? null : form.notes,
        };
        let url = apiUrl + "/add";
        if (!isNew.value) url = apiUrl + "/update/" + page.params.id;
        await sendWebRequest(url, "POST", values);
        await router.push({ name: "logbook-list" });
    } catch (error) {
        errorMessage.value = "Could not save this attempt. Please check the values and try again.";
        console.error(error);
    } finally {
        saving.value = false;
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

watch(() => [page.name, page.params.id], refreshOneAttempt, { immediate: true });

function formatDate(value) {
    return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" }).format(new Date(value.replace(" ", "T")));
}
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
