<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import data from "../../../data/database.json";

const page = useRoute();

const area = computed(() => {
  return data.ClimbingArea.find(
    (item) => String(item.area_id) === page.params.id
  );
});
</script>

<template>
  <div v-if="area">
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
</template>