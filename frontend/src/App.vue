<script>
import SiteHeader from './components/SiteHeader.vue';
import { authBaseUrl, currentUser, loadCurrentUser, currentGuest, isAdministrator } from './api';

export default {
  name: 'App',
  components: { SiteHeader },

  data() {
    return { logoutError: '' };
  },

  methods: {
    async focusContent() {
      await this.$nextTick();
      this.$refs.mainContent.focus({ preventScroll: true });
    },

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

        const showsGuestEquipment = currentGuest.value &&
          ['equipment', 'equipment-show'].includes(this.$route.name);
        currentUser.value = null;
        currentGuest.value = null;
        if (showsGuestEquipment || this.$route.meta.requiresAdmin || this.$route.meta.requiresAccount) {
          await this.$router.replace('/');
        }
      } catch {
        this.logoutError = 'Could not log out. Please try again.';
      }
    }
  },

  computed: {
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
    <a class="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader
      :user="signedInUser"
      :guest="Boolean(guestSession)"
      :can-manage="canManage"
      @logout="logOut"
      @menu-navigation="focusContent"
    />

    <main id="main-content" ref="mainContent" class="page-container content-page" tabindex="-1">
      <p v-if="logoutError" class="auth-error" role="alert">{{ logoutError }}</p>
      <RouterView />
    </main>

    <footer class="site-footer">
      <div class="page-container site-footer-inner">
        <strong>myRock</strong>
        <div class="site-footer-links">
          <a href="https://github.com/laura-morenomaza/myRock#project-members">Project members</a>
          <a href="https://github.com/laura-morenomaza/myRock">GitHub</a>
          <a href="https://github.com/laura-morenomaza/myRock/blob/main/LICENSE">Legal information</a>
        </div>
      </div>
    </footer>
  </div>
</template>
