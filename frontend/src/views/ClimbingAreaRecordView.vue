<script setup>
  import { computed, reactive, watch } from "vue";
  import { useRoute } from "vue-router";
  import data from "../../../data/database.json";

  const page = useRoute();

  const isNew = computed(() => page.name === "area-new");

  const isEditing = computed(() => page.name === "area-edit");

  const isForm = computed(() => isNew.value || isEditing.value);

  const area = computed(() => isNew.value ? null : data.ClimbingArea.find(
    (item) => String(item.area_id) === page.params.id
  ));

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

  watch(() => [page.name, page.params.id], () => {
    Object.assign(form, emptyArea(), area.value ?? {});
  }, { immediate: true });

</script>

<template>
  <main class="route-page">
    <RouterLink class="route-back" :to="{ name: 'areas-list' }">
      ← Back to climbing areas
    </RouterLink>

    <template v-if="isNew || area">
    <div class="route-heading">
      <div>
        <h1>{{ isNew ? "Add climbing area" : isEditing ? "Edit climbing area" : area.area_name }}</h1>
        <p class="route-subtitle">{{ isForm ? "Enter the climbing area details below." : "Climbing area datasheet" }}</p>
      </div>
      <RouterLink v-if="!isForm" class="action-button action-button-outline" :to="{ name: 'area-edit', params: { id: area.area_id } }">Edit climbing area</RouterLink>
    </div>

    <form v-if="isForm" class="route-record" @submit.prevent>
      <div class="route-form-grid">
      <label>
        <span>Name</span>
        <input v-model="form.area_name" type="text" required />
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
        <input v-model="form.address" type="text" required />
      </label>

      <label>
        <span>City</span>
        <input v-model="form.city" type="text" required />
      </label>

      <label>
        <span>Country</span>
        <input v-model="form.country" type="text" required />
      </label>

      <label>
        <span>Latitude</span>
        <input v-model="form.latitude" type="number" step="any" />
      </label>

      <label>
        <span>Longitude</span>
        <input v-model="form.longitude" type="number" step="any" />
      </label>

      </div>
      <div class="route-form-actions button-group">
        <RouterLink
          class="action-button action-button-outline"
          :to="{ name: 'areas-list' }"
        >
          Cancel
        </RouterLink>

        <button
          type="submit"
          class="action-button action-button-primary"
        >
          Submit
        </button>
      </div>
    </form>

    <dl v-else class="route-record route-datasheet">
      <div><dt>Name</dt><dd>{{ area.area_name }}</dd></div>
      <div><dt>Type</dt><dd>{{ area.area_type === "indoor" ? "Indoor gym" : "Outdoor area" }}</dd></div>
      <div><dt>Address</dt><dd>{{ area.address }}</dd></div>
      <div><dt>City</dt><dd>{{ area.city }}</dd></div>
      <div><dt>Country</dt><dd>{{ area.country }}</dd></div>
      <div><dt>Coordinates</dt><dd>{{ area.latitude ?? "—" }}, {{ area.longitude ?? "—" }}</dd></div>
    </dl>
    </template>

    <div v-else class="route-empty">
      <h1>Climbing area not found</h1>
    </div>
  </main>
</template>
