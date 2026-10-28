import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ClimbingAreasView from '../views/ClimbingAreasView.vue'
import EquipmentView from '../views/EquipmentView.vue'
import RoutesView from '../views/RoutesView.vue'
import RouteRecordView from '../views/RouteRecordView.vue'

import EquipmentRecordView from "../views/EquipmentRecordView.vue";
import EquipmentDetailView from "../views/EquipmentDetailView.vue";

export default createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/climbing-areas', component: ClimbingAreasView },
    { path: '/equipment', component: EquipmentView },
    { path: '/routes', redirect: '/routes/list/all' },
    { path: '/routes/list/all', name: 'routes-list', component: RoutesView },
    { path: '/routes/new', name: 'route-new', component: RouteRecordView },
    { path: '/routes/:id/edit', name: 'route-edit', component: RouteRecordView },
    { path: '/routes/:id', name: 'route-show', component: RouteRecordView },
    { path: '/routes/list/all', component: RoutesView },
    { path: "/equipment", name: "equipment", component: EquipmentView,},
    { path: "/equipment/new", name: "equipment-new", component: EquipmentRecordView,},
    { path: "/equipment/:id", name: "equipment-detail",component: EquipmentDetailView,},
    { path: "/equipment/:id/edit",name: "equipment-edit",component: EquipmentRecordView,},
  ],
})

  