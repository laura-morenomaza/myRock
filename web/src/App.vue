<script setup>
import { useRouter } from "vue-router";
/* The path is calculated relative to the folder containing the file where you are writing the import. */
import logo from "./assets/images/myrock-logo.svg";

const router = useRouter();
</script>

<template>
  <div class="website">
    <header>
      <button class="logo" aria-label="myRock home" @click="router.push('/')">
        <img :src="logo" alt="myRock" />
      </button>
      <nav aria-label="Main navigation">
        <RouterLink to="/" active-class="active">Home</RouterLink>
        <RouterLink to="/climbing-areas" active-class="active">Climbing Areas</RouterLink>
        <RouterLink to="/routes/list/all" active-class="active">Routes</RouterLink>
        <RouterLink to="/equipment" active-class="active">Equipment</RouterLink>
      </nav>
    </header>

    <RouterView @browse-areas="router.push('/climbing-areas')" />

    <footer>myRock · Laura Moreno Maza · Taha Ezzahraoui · Mathis Poggi</footer>
  </div>
</template>
