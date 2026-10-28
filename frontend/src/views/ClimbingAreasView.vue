<script setup>
import { computed, reactive } from "vue";
/* The path is calculated relative to the folder containing the file where you are writing the import. */
import data from "../../../data/database.json";

const areas = data.ClimbingArea;

const countries = [
  "Austria",
  "France",
  "Germany",
  "Italy",
  "Spain",
  "United Kingdom",
];

const filters = reactive({
  name: "",
  type: "",
  country: "",
});

const visibleAreas = computed(() => {
  const searchedName = filters.name.trim().toLocaleLowerCase();

  return areas.filter((area) => {
    return (
      area.area_name.toLocaleLowerCase().includes(searchedName) &&
      (!filters.type || area.area_type === filters.type) &&
      (!filters.country || area.country === filters.country)
    );
  });
});

function resetFilters() {
  filters.name = "";
  filters.type = "";
  filters.country = "";
}
</script>

<template>
  <main class="catalogue">
    <h1>Climbing Areas</h1>
    
    <RouterLink
      class="action-button action-button-outline"
      :to="{ name: 'area-new' }"
    >
      + Add climbing area
    </RouterLink>
    
    <p class="subtitle">
      Discover indoor gyms and outdoor climbing areas around the world.
    </p>
    
    <input
      v-model="filters.name"
      type="search"
      placeholder="Search by name"
    />
    
    <select v-model="filters.type">
      <option value="">All types</option>
      <option value="indoor">Indoor gym</option>
      <option value="outdoor">Outdoor area</option>
    </select>

    <select v-model="filters.country">
      <option value="">All countries</option>

      <option
        v-for="country in countries"
        :key="country"
        :value="country"
      >
        {{ country }}
      </option>
    </select>

    <button
    type="button"
    class="reset-button"
    @click="resetFilters"
    >
      Reset
    </button>
    
    <p class="count">{{ areas.length }} climbing areas</p>

    <div class="cards">
      <article v-for="area in visibleAreas" :key="area.area_id" class="card">
        
        <p class="type">
          {{ area.area_type === "indoor" ? "INDOOR GYM" : "OUTDOOR AREA" }}
        
        </p>
        <h2>{{ area.area_name }}</h2>
        <p>{{ area.address }}</p>
        <p>{{ area.city }}, {{ area.country }}</p>
        
        <div class="row-actions">
          <RouterLink
            :to="{ name: 'area-show', params: { id: area.area_id } }"
          >
            Show
          </RouterLink>

          <RouterLink
            :to="{ name: 'area-edit', params: { id: area.area_id } }"
          >
            Edit
          </RouterLink>
          <button type="button">Delete</button>
        </div>

      </article>
    </div>
  </main>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border: 1px solid #d6ded6;
  border-radius: 12px;
  font-size: 14px;
}
.card h2 {
  font-size: 16px;
}
.type,
.details {
  font-size: 12px;
  color: #6a726a;
}

@media (max-width: 700px) {
  .cards {
    grid-template-columns: 1fr;
  }
}
</style>
