<script setup>
/* The path is calculated relative to the folder containing the file where you are writing the import. */
import hero from "../assets/images/hero.png";

defineEmits(["browse-areas"]);
</script>

<template>
  <main>
    <section class="hero">
      <img :src="hero" alt="Climbers bouldering in a forest" />
      <div>
        <h1>Your Climbing Logbook</h1>
        <h2>Explore. Climb. Remember.</h2>
        <p>Discover climbing areas, routes and equipment around the world.</p>
      </div>
    </section>
    <section class="intro">
      <h2>How does it work?</h2>
      <p>Choose a climbing area → Discover its routes → Browse equipment</p>
    </section>
    <section class="welcome">
      <h2>Ready to discover your next climb?</h2>
      <button class="primary" @click="$emit('browse-areas')">
        Browse climbing areas
      </button>
    </section>
  </main>
</template>

<style scoped>
.hero {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 230px;
  padding: 32px;
  text-align: center;
  color: #fff0e7;
}
.hero > img {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero::after {
  content: "";
  position: absolute;
  inset: 0;
  background: #06090685;
}
.hero > div {
  position: relative;
  z-index: 1;
}
.hero h2 {
  margin: 12px 0;
  color: #f45625;
}
.hero p {
  line-height: 1.6;
}
.intro,
.welcome {
  padding: 28px 20px;
  text-align: center;
}
.intro {
  background: #f6f7f3;
}
.intro p {
  margin-top: 12px;
  color: #6a726a;
  line-height: 1.6;
}
.primary {
  margin-top: 18px;
  padding: 13px 24px;
  border: 0;
  border-radius: 30px;
  background: #f45625;
  color: white;
}
</style>
