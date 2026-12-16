<script>
export default {
  name: 'AdminView',
};
</script>

<template>
  <div>
    <div class="page-heading">
      <h1>Administration</h1>
    </div>

    <nav class="button-group" aria-label="Administration">
      <RouterLink class="action-button action-button-primary" :to="{ name: 'admin-users' }">Manage users</RouterLink>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'areas-list' }">Climbing areas</RouterLink>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'routes-list' }">Routes</RouterLink>
      <RouterLink class="action-button action-button-outline" :to="{ name: 'equipment' }">Equipment</RouterLink>
    </nav>
  </div>
</template>

