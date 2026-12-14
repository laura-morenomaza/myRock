<script>
export default {
  name: 'AuthCard',
  props: {
    titleId: {
      type: String,
      required: true
    }
  }
};
</script>

<template>
  <main class="auth-page">
    <section class="auth-card" :aria-labelledby="titleId">
      <slot />
    </section>
  </main>
</template>
