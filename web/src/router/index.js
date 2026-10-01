import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import RoutesListView from '../views/RoutesListView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/routes', redirect: '/routes/list/all' },
  { path: '/routes/list/all', component: RoutesListView },
]

export default createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
})
