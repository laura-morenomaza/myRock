<script>
export default {
  name: 'AdminView',
};
</script>

<template>
  <main class="content-page">
    <div class="page-heading">
      <h1>Administration</h1>
    </div>

    <nav class="admin-links button-group" aria-label="Administration">
      <RouterLink class="action-button action-button-primary" :to="{ name: 'admin-users' }">Manage users</RouterLink>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'areas-list' }">Climbing areas</RouterLink>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'routes-list' }">Routes</RouterLink>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'equipment' }">Equipment</RouterLink>
    </nav>
  </main>
</template>

<style scoped>
.admin-links { display: flex; flex-wrap: wrap; gap: 12px; }
</style>
