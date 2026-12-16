<script setup>
import hero from '../../assets/images/hero.png';
</script>

<template>
  <div class="explore-page">
    <section class="hero" aria-labelledby="explore-title">
      <img :src="hero" alt="" width="1600" height="1066" fetchpriority="high" />
      <div class="hero-content">
        <h1 id="explore-title">Your Climbing Logbook</h1>
        <p>Discover climbing areas, routes and equipment around the world.</p>
        <RouterLink class="action-button action-button-primary" :to="{ name: 'areas-list' }">Browse climbing areas</RouterLink>
      </div>
    </section>

    <section class="panel explore-links" aria-labelledby="explore-links-title">
      <h2 id="explore-links-title">Find your next climb</h2>
      <div class="button-group">
        <RouterLink class="action-button action-button-outline" :to="{ name: 'routes-list' }">Discover routes</RouterLink>
        <RouterLink class="action-button action-button-outline" :to="{ name: 'equipment' }">Browse equipment</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.explore-page {
  display: grid;
  gap: var(--section-gap);
}

.hero {
  position: relative;
  isolation: isolate;
  display: grid;
  align-items: end;
  min-height: clamp(22rem, 42vw, 33rem);
  overflow: hidden;
  padding: clamp(1.25rem, 5vw, 4rem);
  border-radius: var(--radius-panel);
  color: #fff;
  background: var(--ink);
}

.hero img, .hero::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.hero img {
  z-index: -2;
  object-fit: cover;
  object-position: center 52%;
}

.hero::after {
  z-index: -1;
  content: "";
  background: linear-gradient(78deg, rgb(27 22 19 / 95%), rgb(27 22 19 / 64%) 54%, rgb(27 22 19 / 8%)),
    linear-gradient(0deg, rgb(27 22 19 / 70%), transparent 75%);
}

.hero-content {
  display: grid;
  justify-items: start;
  gap: 1rem;
  max-width: 37rem;
}

.hero h1 {
  max-width: 10ch;
  font-size: clamp(2.6rem, 7vw, 5.75rem);
  color: inherit;
}

.hero p { max-width: 39ch; }

.explore-links {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
