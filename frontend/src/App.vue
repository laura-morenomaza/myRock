<script>
import logo from './assets/images/myrock-logo.svg';

export default {
  name: 'App',

  data() {
    return { logo };
  },

  computed: {
    isRoutesPage() {
      return this.$route.path.startsWith('/routes');
    },

    isLogbookPage() {
      return this.$route.path.startsWith('/my-logbook');
    }
  }
};
</script>

<template>
  <div class="website">
    <header>
      <button class="logo" aria-label="myRock home" @click="$router.push('/')">
        <img :src="logo" alt="myRock" />
      </button>
      <nav aria-label="Main navigation">
        <RouterLink to="/" active-class="active">Explore</RouterLink>
        <RouterLink to="/climbing-areas" active-class="active">Climbing Areas</RouterLink>
        <RouterLink to="/routes/list/all" active-class="active" :class="{ active: isRoutesPage }" :aria-current="isRoutesPage ? 'page' : undefined">Routes</RouterLink>
        <RouterLink to="/my-logbook" active-class="active" :class="{ active: isLogbookPage }">My Logbook</RouterLink>
        <RouterLink to="/equipment" active-class="active">Equipment</RouterLink>
        <RouterLink :to="{ name: 'login' }" active-class="active">Login</RouterLink>
      </nav>
    </header>

    <RouterView @browse-areas="$router.push('/climbing-areas')" />

    <footer>
      <span>myRock</span><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock#project-members">Project members</a><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock">GitHub</a><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock/blob/main/LICENSE">Legal information</a>
    </footer>
  </div>
</template>
