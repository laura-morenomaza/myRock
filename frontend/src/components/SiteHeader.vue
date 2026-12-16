<script>
import logo from '../assets/images/myrock-logo.svg';

const links = [
  { to: '/', label: 'Explore' },
  { to: '/climbing-areas', label: 'Climbing Areas' },
  { to: '/routes/list/all', section: '/routes', label: 'Routes' },
  { to: '/my-logbook', label: 'My Logbook' },
  { to: '/equipment', label: 'Equipment' },
  { to: '/admin', label: 'Admin', adminOnly: true },
];

export default {
  props: {
    user: Object,
    guest: Boolean,
    canManage: Boolean,
  },
  emits: ['logout', 'menu-navigation'],
  data() {
    return { logo, menuOpen: false };
  },
  computed: {
    navigationLinks() {
      return this.canManage ? links : links.filter(link => !link.adminOnly);
    },
  },
  watch: {
    '$route.path'() {
      this.closeAfterNavigation();
    },
  },
  methods: {
    isActive(link) {
      const section = link.section || link.to;
      return this.$route.path === section || this.$route.path.startsWith(section + '/');
    },
    closeMenu(restoreFocus = false) {
      if (!this.menuOpen) return;
      this.menuOpen = false;
      if (restoreFocus) this.$refs.menuToggle.focus();
    },
    closeAfterNavigation() {
      if (!this.menuOpen) return;
      this.closeMenu();
      this.$emit('menu-navigation');
    },
    closeOnCurrentLink(event) {
      const { altKey, ctrlKey, metaKey, shiftKey, currentTarget } = event;
      if (altKey || ctrlKey || metaKey || shiftKey) return;
      if (currentTarget.pathname === this.$route.path) this.closeAfterNavigation();
    },
  },
};
</script>

<template>
  <header class="site-header" @keydown.esc="closeMenu(true)">
    <div class="site-header-inner page-container">
      <RouterLink class="site-logo" to="/" aria-label="myRock home" @click="closeOnCurrentLink">
        <img :src="logo" alt="" width="126" height="42" />
      </RouterLink>
      <button
        ref="menuToggle"
        class="menu-toggle action-button action-button-outline"
        type="button"
        aria-controls="site-menu"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <span class="menu-icon" aria-hidden="true"></span>
        {{ menuOpen ? 'Close' : 'Menu' }}
      </button>
      <div id="site-menu" class="site-menu" :class="{ 'is-open': menuOpen }">
        <nav class="site-nav" aria-label="Main navigation">
          <RouterLink
            v-for="link in navigationLinks"
            :key="link.to"
            :to="link.to"
            class="site-nav-link"
            :class="{ 'is-active': isActive(link) }"
            :aria-current="$route.path === link.to ? 'page' : isActive(link) ? 'location' : undefined"
            @click="closeOnCurrentLink"
          >{{ link.label }}</RouterLink>
        </nav>
        <div class="site-account">
          <template v-if="user || guest">
            <span class="site-account-name">{{ user ? `Signed in as ${user.first_name}` : 'Guest' }}</span>
            <button type="button" class="action-button action-button-outline" @click="$emit('logout')">Log out</button>
          </template>
          <RouterLink v-else class="action-button action-button-outline" :to="{ name: 'login' }" @click="closeOnCurrentLink">
            Log in
          </RouterLink>
        </div>
      </div>
    </div>
  </header>
</template>
