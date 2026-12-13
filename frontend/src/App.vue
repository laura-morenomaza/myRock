<script setup>
import { useRoute, useRouter } from "vue-router";
// The path is calculated relative to the folder containing the file where you are writing the import.
import logo from "./assets/images/myrock-logo.svg";

const router = useRouter();
const page = useRoute();
</script>

<template>
  <div class="website">
    <header>
      <button class="logo" aria-label="myRock home" @click="router.push('/')">
        <img :src="logo" alt="myRock" />
      </button>
      <nav aria-label="Main navigation">
        <RouterLink to="/" active-class="active">Explore</RouterLink>
        <RouterLink to="/climbing-areas" active-class="active">Climbing Areas</RouterLink>
        <RouterLink to="/routes/list/all" active-class="active" :class="{ active: page.path.startsWith('/routes') }" :aria-current="page.path.startsWith('/routes') ? 'page' : undefined">Routes</RouterLink>
        <RouterLink to="/my-logbook" active-class="active" :class="{ active: page.path.startsWith('/my-logbook') }">My Logbook</RouterLink>
        <RouterLink to="/equipment" active-class="active">Equipment</RouterLink>
        <RouterLink :to="{ name: 'login' }" active-class="active">Login</RouterLink>
      </nav>
    </header>

    <RouterView @browse-areas="router.push('/climbing-areas')" />

    <footer>
      <span>myRock</span><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock#project-members">Project members</a><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock">GitHub</a><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock/blob/main/LICENSE">Legal information</a>
    </footer>
  </div>
</template>
