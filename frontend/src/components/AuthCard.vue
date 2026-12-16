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
  <section class="auth-card panel" :aria-labelledby="titleId">
    <slot />
  </section>
</template>
