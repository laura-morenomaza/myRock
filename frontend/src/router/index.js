import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ClimbingAreasView from '../views/ClimbingAreasView.vue'
import ClimbingAreaRecordView from '../views/ClimbingAreaRecordView.vue'
import EquipmentView from '../views/EquipmentView.vue'
import RoutesView from '../views/RoutesView.vue'
import RouteRecordView from '../views/RouteRecordView.vue'
import LogbookView from '../views/LogbookView.vue'
import LogbookRecordView from '../views/LogbookRecordView.vue'
import EquipmentRecordView from '../views/EquipmentRecordView.vue'
import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'

export default createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },

    { path: '/climbing-areas', name: 'areas-list', component: ClimbingAreasView },
    { path: '/climbing-areas/new', name: 'area-new', component: ClimbingAreaRecordView },
    { path: '/climbing-areas/:id/edit', name: 'area-edit', component: ClimbingAreaRecordView },
    { path: '/climbing-areas/:id', name: 'area-show', component: ClimbingAreaRecordView },

    { path: '/routes', redirect: '/routes/list/all' },
    { path: '/routes/list/all', name: 'routes-list', component: RoutesView },
    { path: '/routes/new', name: 'route-new', component: RouteRecordView },
    { path: '/routes/:id/edit', name: 'route-edit', component: RouteRecordView },
    { path: '/routes/:id', name: 'route-show', component: RouteRecordView },

    { path: '/my-logbook', name: 'logbook-list', component: LogbookView },
    { path: '/my-logbook/new', name: 'attempt-new', component: LogbookRecordView },
    { path: '/my-logbook/:id/edit', name: 'attempt-edit', component: LogbookRecordView },
    { path: '/my-logbook/:id', name: 'attempt-show', component: LogbookRecordView },

    { path: '/equipment', name: 'equipment', component: EquipmentView },
    { path: '/equipment/new', name: 'equipment-new', component: EquipmentRecordView },
    { path: '/equipment/borrowing', name: 'equipment-borrowing', component: EquipmentRecordView },
    { path: '/equipment/:id', name: 'equipment-show', component: EquipmentRecordView },
    { path: '/equipment/:id/edit', name: 'equipment-edit', component: EquipmentRecordView },

    { path: '/auth', name: 'login', component: LoginView },
    { path: '/signup', name: 'signup', component: SignupView },
  ],
})
