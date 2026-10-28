<script setup>
  import { computed, reactive, watch } from "vue";
  import { useRoute } from "vue-router";
  import data from "../../../data/database.json";

  const page = useRoute();

  const isNew = computed(() => page.name === "area-new");

  const isEditing = computed(() => page.name === "area-edit");

  const isForm = computed(() => isNew.value || isEditing.value);

  const area = computed(() => {
    return data.ClimbingArea.find(
      (item) => String(item.area_id) === page.params.id
    );
  });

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

  watch(
  area,

  function (selectedArea) {
    if (selectedArea) {
      form.area_name = selectedArea.area_name;
      form.area_type = selectedArea.area_type;
      form.address = selectedArea.address;
      form.city = selectedArea.city;
      form.country = selectedArea.country;
      form.latitude = selectedArea.latitude;
      form.longitude = selectedArea.longitude;
    }
  },

  { immediate: true }
);
</script>

<template>
  <main class="catalogue">
    <RouterLink :to="{ name: 'areas-list' }">
      ← Back to climbing areas
    </RouterLink>

    <form v-if="isForm" @submit.prevent>
      <h1>
        {{ isNew ? "Add climbing area" : "Edit climbing area" }}
      </h1>

      <label>
        Name
        <input v-model="form.area_name" type="text" />
      </label>

      <label>
        Type
        <select v-model="form.area_type">
          <option value="">Select a type</option>
          <option value="indoor">Indoor gym</option>
          <option value="outdoor">Outdoor area</option>
        </select>
      </label>

      <label>
        Address
        <input v-model="form.address" type="text" />
      </label>

      <label>
        City
        <input v-model="form.city" type="text" />
      </label>

      <label>
        Country
        <input v-model="form.country" type="text" />
      </label>

      <label>
        Latitude
        <input v-model="form.latitude" type="number" step="any" />
      </label>

      <label>
        Longitude
        <input v-model="form.longitude" type="number" step="any" />
      </label>

      <div class="button-group">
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

    <div v-else-if="area">
      <h1>{{ area.area_name }}</h1>
      <p>{{ area.address }}</p>
      <p>{{ area.city }}, {{ area.country }}</p>
      <p>
        {{ area.area_type === "indoor" ? "Indoor gym" : "Outdoor area" }}
      </p>
    </div>

    <div v-else>
      <h1>Climbing area not found</h1>
    </div>
  </main>
</template>