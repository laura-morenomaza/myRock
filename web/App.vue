<script setup>
import { ref } from "vue";
import logo from "./images/myrock-logo.svg";
import HomeView from "./views/HomeView.vue";
import ClimbingAreasView from "./views/ClimbingAreasView.vue";
import RoutesView from "./views/RoutesView.vue";
import EquipmentView from "./views/EquipmentView.vue";

// App gère seulement la navigation et la structure commune.
const page = ref("home");
</script>

<template>
  <div class="website">
    <header>
      <button class="logo" aria-label="myRock home" @click="page = 'home'">
        <img :src="logo" alt="myRock" />
      </button>
      <nav aria-label="Main navigation">
        <button :class="{ active: page === 'home' }" @click="page = 'home'">
          Home
        </button>
        <button :class="{ active: page === 'areas' }" @click="page = 'areas'">
          Climbing Areas
        </button>
        <button :class="{ active: page === 'routes' }" @click="page = 'routes'">
          Routes
        </button>
        <button
          :class="{ active: page === 'equipment' }"
          @click="page = 'equipment'"
        >
          Equipment
        </button>
      </nav>
    </header>

    <HomeView v-if="page === 'home'" @browse-areas="page = 'areas'" />
    <ClimbingAreasView v-else-if="page === 'areas'" />
    <RoutesView v-else-if="page === 'routes'" />
    <EquipmentView v-else-if="page === 'equipment'" />

    <footer>myRock · Laura Moreno Maza · Taha Ezzahraoui · Mathis Poggi</footer>
  </div>
</template>
