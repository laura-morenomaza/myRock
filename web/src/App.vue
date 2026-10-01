<template>
  <header>
    <h2>myRock</h2>
    <nav>
      <router-link to="/">Accueil</router-link>
      <router-link to="/routes/list/all">Liste des voies</router-link>
    </nav>
  </header>

  <router-view />
</template>

<style>
body {
  margin: 0;
  background-color: #f5f5f5;
  color: #333;
  font-family: Arial, Helvetica, sans-serif;
}

header {
  padding: 16px 24px;
  background-color: #fff;
  border-bottom: 1px solid #ddd;
}

header h2 {
  margin: 0 0 12px;
  color: #d65a25;
}

nav a {
  margin-right: 20px;
  color: #333;
  text-decoration: none;
}

nav a:hover {
  text-decoration: underline;
}
</style>
