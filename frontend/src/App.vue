<script>
import logo from './assets/images/myrock-logo.svg';
import { authBaseUrl, currentUser, loadCurrentUser, currentGuest, isAdministrator } from './api';

export default {
  name: 'App',

  data() {
    return { logo, logoutError: '' };
  },

  methods: {
    async logOut() {
      this.logoutError = '';

      try {
        const response = await fetch(new URL('logout', authBaseUrl), {
          method: 'POST',
          credentials: 'include' // Sends the session cookie so Express knows which session to log out
        });

        if (!response.ok) {
          throw new Error('Could not log out.');
        }

        currentUser.value = null;
        currentGuest.value = null;
        if (this.$route.meta.requiresAdmin || this.$route.meta.requiresAccount) {
          await this.$router.replace('/');
        }
      } catch {
        this.logoutError = 'Could not log out. Please try again.';
      }
    }
  },

  computed: {
    isRoutesPage() {
      return this.$route.path.startsWith('/routes');
    },

    isLogbookPage() {
      return this.$route.path.startsWith('/my-logbook');
    },

    canManage() {
      return isAdministrator.value;
    },

    signedInUser() {
      return currentUser.value;
    },

    guestSession() {
      return currentGuest.value;
    }
  },

  async mounted() {
    try {
      await loadCurrentUser();
    } catch (error) {
      console.error(error.message);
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
        <RouterLink v-if="canManage" :to="{ name: 'admin' }" active-class="active">Admin</RouterLink>

        <div v-if="signedInUser || guestSession">
          <span v-if="signedInUser">Signed in as {{ signedInUser.first_name }}</span>
          <span v-else>Guest</span>
          <button type="button" @click="logOut">Log out</button>
        </div>
        <RouterLink v-else :to="{ name: 'login' }" active-class="active">Login</RouterLink>
      </nav>
    </header>

    <p v-if="logoutError" class="auth-error" role="alert">{{ logoutError }}</p>

    <RouterView @browse-areas="$router.push('/climbing-areas')" />

    <footer>
      <span>myRock</span><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock#project-members">Project members</a><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock">GitHub</a><span aria-hidden="true"> · </span>
      <a href="https://github.com/laura-morenomaza/myRock/blob/main/LICENSE">Legal information</a>
    </footer>
  </div>
</template>
