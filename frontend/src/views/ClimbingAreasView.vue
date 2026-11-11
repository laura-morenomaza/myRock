<script setup>
import { computed, reactive, onMounted, ref } from "vue";

const areas = ref([]);
const countries = computed(() =>
  [...new Set(areas.value.map((area) => area.country))].sort()
);
const filters = reactive({ name: "", type: "", country: "" });

const visibleAreas = computed(() => {
  const searchedName = filters.name.trim().toLocaleLowerCase();

  return areas.value.filter((area) =>
    area.area_name.toLocaleLowerCase().includes(searchedName) &&
    (!filters.type || area.area_type === filters.type) &&
    (!filters.country || area.country === filters.country)
  );
});

onMounted(async () => {
  // Fetch climbing areas from the backend API
  try {
    const response = await fetch("http://localhost:9000/myrockapi/list");
    const climbingAreas = await response.json();
    areas.value = climbingAreas; 
  } catch (error) {
    console.error("Error fetching climbing areas:", error);
  }
});

function resetFilters() {
  filters.name = "";
  filters.type = "";
  filters.country = "";
}

</script>

<template>
  <main class="content-page">
    <div class="page-heading">
      <div>
        <h1>Climbing Areas</h1>
        <p class="page-subtitle">Discover indoor gyms and outdoor climbing areas around the world.</p>
      </div>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'area-new' }">+ Add climbing area</RouterLink>
    </div>

    <div class="filter-grid area-filter-grid" aria-label="Filter climbing areas">
      <label class="filter-field"><span class="sr-only">Name</span><input v-model="filters.name" type="search" placeholder="Search by name" /></label>
      <label class="filter-field select-field"><span class="sr-only">Type</span><select v-model="filters.type"><option value="">All types</option><option value="indoor">Indoor gym</option><option value="outdoor">Outdoor area</option></select></label>
      <label class="filter-field select-field"><span class="sr-only">Country</span><select v-model="filters.country"><option value="">All countries</option><option v-for="country in countries" :key="country" :value="country">{{ country }}</option></select></label>
    </div>

    <div class="list-toolbar">
      <p role="status">{{ areas.length }} climbing areas &middot; showing {{ visibleAreas.length }}</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>

    <div class="cards">
      <article v-for="area in visibleAreas" :key="area.area_id" class="card">
        <p class="type">{{ area.area_type === "indoor" ? "INDOOR GYM" : "OUTDOOR AREA" }}</p>
        <h2>{{ area.area_name }}</h2>
        <p>{{ area.address }}</p>
        <p>{{ area.city }}, {{ area.country }}</p>
        <div class="row-actions">
          <RouterLink :to="{ name: 'area-show', params: { id: area.area_id } }">Show</RouterLink>
          <RouterLink :to="{ name: 'area-edit', params: { id: area.area_id } }">Edit</RouterLink>
          <button type="button" :aria-label="`Delete ${area.area_name}`">Delete</button>
        </div>
      </article>
    </div>

    <div v-if="visibleAreas.length === 0" class="content-empty">
      <strong>No climbing areas found</strong>
      <p>Try different filters or reset them.</p>
      <button type="button" class="reset-button" @click="resetFilters">Reset filters</button>
    </div>
  </main>
</template>

<style scoped>
.area-filter-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 230px;
  padding: 22px;
  border: 1px solid #d6ded6;
  border-radius: 18px;
  font-size: 14px;
}
.card h2 { font-size: 20px; }
.type { font-size: 12px; color: #6a726a; }
.row-actions { margin-top: auto; padding-top: 8px; }
@media (max-width: 900px) { .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 650px) { .area-filter-grid, .cards { grid-template-columns: 1fr; } }
</style>
