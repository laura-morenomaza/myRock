<script setup>
  import { computed, reactive, ref, watch } from "vue";
  import { useRoute, useRouter } from "vue-router";

  const page = useRoute();
  const router = useRouter();
  const apiUrl = "http://localhost:9000/myrockapi";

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

  async function saveArea() {
    if (!isEditing.value || saving.value) return;
    const areaId = page.params.id;
    const url = `${apiUrl}/update/${encodeURIComponent(areaId)}`;
    const changes = { area_name: form.area_name };
    saving.value = true;
    saveError.value = "";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "Could not save the climbing area.");
      }

      if (isEditing.value && page.params.id === areaId) {
        await router.push({ name: "area-show", params: { id: areaId } });
      }
    } catch (error) {
      if (isEditing.value && page.params.id === areaId) {
        saveError.value = error.message;
      }
    } finally {
      saving.value = false;
    }
  }

  watch(() => [page.name, page.params.id], async ([routeName, areaId], _, onCleanup) => {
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
      const response = await fetch(url, { signal: controller.signal });
      if (response.status === 404) return;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const record = await response.json();
      if (controller.signal.aborted) return;
      area.value = record;
      Object.assign(form, record);
    } catch {
      if (!controller.signal.aborted) loadError.value = "Could not load this climbing area.";
    } finally {
      if (!controller.signal.aborted) loading.value = false;
    }
  }, { immediate: true });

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
        <p class="page-subtitle">{{ isEditing ? "You can edit the climbing area name." : isForm ? "Enter the climbing area details below." : "Climbing area datasheet" }}</p>
      </div>
      <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'area-edit', params: { id: area.area_id } }">Edit climbing area</RouterLink>
    </div>

    <form v-if="isForm" class="record-panel" @submit.prevent="saveArea">
      <div class="form-grid">
      <label>
        <span>Name</span>
        <input v-model="form.area_name" type="text" maxlength="80" required />
      </label>

      <label>
        <span>Type</span>
        <select v-model="form.area_type" :disabled="isEditing" required>
          <option disabled value="">Select a type</option>
          <option value="indoor">Indoor gym</option>
          <option value="outdoor">Outdoor area</option>
        </select>
      </label>

      <label>
        <span>Address</span>
        <input v-model="form.address" type="text" :disabled="isEditing" required />
      </label>

      <label>
        <span>City</span>
        <input v-model="form.city" type="text" :disabled="isEditing" required />
      </label>

      <label>
        <span>Country</span>
        <input v-model="form.country" type="text" :disabled="isEditing" required />
      </label>

      <label>
        <span>Latitude</span>
        <input v-model="form.latitude" type="number" step="any" :disabled="isEditing" />
      </label>

      <label>
        <span>Longitude</span>
        <input v-model="form.longitude" type="number" step="any" :disabled="isEditing" />
      </label>

      </div>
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
