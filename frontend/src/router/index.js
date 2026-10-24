import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ClimbingAreasView from '../views/ClimbingAreasView.vue'
import EquipmentView from '../views/EquipmentView.vue'
import RoutesView from '../views/RoutesView.vue'

export default createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/climbing-areas', component: ClimbingAreasView },
    { path: '/equipment', component: EquipmentView },
    { path: '/routes', redirect: '/routes/list/all' },
    { path: '/routes/list/all', component: RoutesView },
  ],
})
