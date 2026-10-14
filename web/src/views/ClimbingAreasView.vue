<script setup>
/* The path is calculated relative to the folder containing the file where you are writing the import. */
import data from "../../../data/frontend.json";

const areas = data.ClimbingArea;
</script>

<template>
  <main class="catalogue">
    <h1>Climbing Areas</h1>
    <p class="subtitle">
      Discover indoor gyms and outdoor climbing areas around the world.
    </p>
    <p class="count">{{ areas.length }} climbing areas</p>

    <div class="cards">
      <article v-for="area in areas" :key="area.area_id" class="card">
        <p class="type">
          {{ area.area_type === "indoor" ? "INDOOR GYM" : "OUTDOOR AREA" }}
        </p>
        <h2>{{ area.area_name }}</h2>
        <p>{{ area.address }}</p>
        <p>{{ area.city }}, {{ area.country }}</p>
        <p class="details">ID: {{ area.area_id }}</p>
        <p class="details">
          Coordinates: {{ area.latitude ?? "—" }}, {{ area.longitude ?? "—" }}
        </p>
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
