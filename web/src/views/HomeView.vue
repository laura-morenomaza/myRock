<template>
  <main class="home">
    <h1>myRock</h1>
    <p>Découvrez des blocs et des voies, en intérieur comme en extérieur.</p>
    <p>Enregistrez vos tentatives et suivez votre progression.</p>
    <router-link to="/routes/list/all">Voir la liste des voies</router-link>
  </main>
</template>

<style scoped>
.home {
  max-width: 900px;
  margin: 0 auto;
  padding: 48px 24px;
  text-align: center;
}

h1 {
  color: #d65a25;
  font-size: 40px;
}

p {
  line-height: 1.6;
}
</style>
