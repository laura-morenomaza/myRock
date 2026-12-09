<script setup>
import { apiBaseUrl } from "../api";
  import { computed, reactive, ref, watch } from "vue";
  import { useRoute, useRouter } from "vue-router";

  const page = useRoute();
  const router = useRouter();
  const apiUrl = `${apiBaseUrl}/climbing-areas`;

  const isNew = computed(() => page.name === "area-new");

  const isEditing = computed(() => page.name === "area-edit");

  const isForm = computed(() => isNew.value || isEditing.value);

  const area = ref(null);
  const loading = ref(false);
  const loadError = ref("");
  const saving = ref(false);
  const saveError = ref("");

  const emptyArea = () => ({
    area_name: "",
    area_type: "",
    address: "",
    city: "",
    country: "",
    latitude: "",
    longitude: "",
  });

  const form = reactive(emptyArea());

  async function sendEditRequest() {
    if (!isForm.value || saving.value) return;
    const routeName = page.name;
    const areaId = page.params.id;
    const creating = isNew.value;
    // The teacher uses ID 0 to create a record through the update endpoint.
    const id = creating ? "0" : encodeURIComponent(areaId);
    const stillOnForm = () => page.name === routeName && page.params.id === areaId;
    saving.value = true;
    saveError.value = "";

    try {
      var response = await sendWebRequest(apiUrl + "/update/" + id, "POST", form);
      const savedId = creating ? response.areaId : areaId;
      if (stillOnForm()) {
        await router.push({ name: "area-show", params: { id: savedId } });
      }
    } catch (error) {
      if (stillOnForm()) {
        saveError.value = error.message;
      }
    } finally {
      saving.value = false;
    }
  }

  async function refreshOneArea([routeName, areaId], _, onCleanup) {
    const controller = new AbortController();
    onCleanup(() => controller.abort());

    area.value = null;
    loadError.value = "";
    saveError.value = "";
    loading.value = routeName !== "area-new";
    Object.assign(form, emptyArea());

    if (routeName === "area-new") return;

    try {
      const url = `${apiUrl}/show/${encodeURIComponent(areaId)}`;
      var record = await sendWebRequest(url, "GET", null, controller.signal);
      if (controller.signal.aborted) return;
      area.value = record;
      for (const field of Object.keys(form)) {
        form[field] = record[field] ?? "";
      }
    } catch (error) {
      if (!controller.signal.aborted && error.status !== 404) {
        loadError.value = "Could not load this climbing area.";
        console.error(error);
      }
    } finally {
      if (!controller.signal.aborted) loading.value = false;
    }
  }

  watch(() => [page.name, page.params.id], refreshOneArea, { immediate: true });

async function sendWebRequest(url, methodParam = "GET", bodyObjParam = null, signal = undefined) {
  const response = await fetch(url, {
    credentials: "include",
    method: methodParam,
    body: bodyObjParam == null ? null : JSON.stringify(bodyObjParam),
    signal: signal,
  });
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
}

</script>

<template>
  <main class="content-page">
    <RouterLink class="back-link" :to="{ name: 'areas-list' }">
      ← Back to climbing areas
    </RouterLink>

    <p v-if="loading" role="status">Loading climbing area…</p>
    <p v-else-if="loadError" role="alert">{{ loadError }}</p>
    <template v-else-if="isNew || area">
    <div class="page-heading">
      <div>
        <h1>{{ isNew ? "Add climbing area" : isEditing ? "Edit climbing area" : area.area_name }}</h1>
        <p class="page-subtitle">{{ isForm ? "Enter the climbing area details below." : "Climbing area datasheet" }}</p>
      </div>
      <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'area-edit', params: { id: area.area_id } }">Edit climbing area</RouterLink>
    </div>

    <form v-if="isForm" class="record-panel" @submit.prevent="sendEditRequest">
      <div class="form-grid">
      <label>
        <span>Name</span>
        <input v-model="form.area_name" type="text" maxlength="80" required />
      </label>

      <label>
        <span>Type</span>
        <select v-model="form.area_type" required>
          <option disabled value="">Select a type</option>
          <option value="indoor">Indoor gym</option>
          <option value="outdoor">Outdoor area</option>
        </select>
      </label>

      <label>
        <span>Address</span>
        <input v-model="form.address" type="text" maxlength="150" required />
      </label>

      <label>
        <span>City</span>
        <input v-model="form.city" type="text" maxlength="60" required />
      </label>

      <label>
        <span>Country</span>
        <input v-model="form.country" type="text" maxlength="60" required />
      </label>

      <label>
        <span>Latitude</span>
        <input v-model="form.latitude" type="number" min="-90" max="90" step="any" aria-describedby="area-coordinate-hint" />
      </label>

      <label>
        <span>Longitude</span>
        <input v-model="form.longitude" type="number" min="-180" max="180" step="any" aria-describedby="area-coordinate-hint" />
      </label>

      </div>
      <p id="area-coordinate-hint">Enter both coordinates or leave both blank.</p>
      <p v-if="saveError" role="alert">{{ saveError }}</p>
      <div class="record-actions button-group">
        <RouterLink
          class="action-button action-button-outline"
          :to="{ name: 'areas-list' }"
        >
          Cancel
        </RouterLink>

        <button
          type="submit"
          class="action-button action-button-primary"
          :disabled="saving"
        >{{ saving ? "Saving…" : "Submit" }}</button>
      </div>
    </form>

    <dl v-else class="record-panel record-datasheet">
      <div><dt>Name</dt><dd>{{ area.area_name }}</dd></div>
      <div><dt>Type</dt><dd>{{ area.area_type === "indoor" ? "Indoor gym" : "Outdoor area" }}</dd></div>
      <div><dt>Address</dt><dd>{{ area.address }}</dd></div>
      <div><dt>City</dt><dd>{{ area.city }}</dd></div>
      <div><dt>Country</dt><dd>{{ area.country }}</dd></div>
      <div><dt>Coordinates</dt><dd>{{ area.latitude ?? "—" }}, {{ area.longitude ?? "—" }}</dd></div>
    </dl>
    </template>

    <div v-else class="content-empty">
      <h1>Climbing area not found</h1>
    </div>
  </main>
</template>
