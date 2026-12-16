import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/explore/HomeView.vue'
import ClimbingAreasView from '../views/climbing-areas/ClimbingAreasView.vue'
import ClimbingAreaRecordView from '../views/climbing-areas/ClimbingAreaRecordView.vue'
import EquipmentView from '../views/equipment/EquipmentView.vue'
import RoutesView from '../views/routes/RoutesView.vue'
import RouteRecordView from '../views/routes/RouteRecordView.vue'
import LogbookView from '../views/logbook/LogbookView.vue'
import LogbookRecordView from '../views/logbook/LogbookRecordView.vue'
import EquipmentRecordView from '../views/equipment/EquipmentRecordView.vue'
import MyBorrowingsView from '../views/equipment/MyBorrowingsView.vue'
import LoginView from '../views/auth/LoginView.vue'
import SignupView from '../views/auth/SignupView.vue'
import AdminView from '../views/admin/AdminView.vue'
import AdminUsersView from '../views/admin/AdminUsersView.vue'
import { currentUser, isAdministrator, loadCurrentUser } from '../api'

const adminOnly = { requiresAdmin: true }

const routes = [
  { path: '/', component: HomeView },

  { path: '/climbing-areas', name: 'areas-list', component: ClimbingAreasView },
  { path: '/climbing-areas/new', name: 'area-new', component: ClimbingAreaRecordView, meta: adminOnly },
  { path: '/climbing-areas/:id/edit', name: 'area-edit', component: ClimbingAreaRecordView, meta: adminOnly },
  { path: '/climbing-areas/:id', name: 'area-show', component: ClimbingAreaRecordView },

  { path: '/routes', redirect: '/routes/list/all' },
  { path: '/routes/list/all', name: 'routes-list', component: RoutesView },
  { path: '/routes/new', name: 'route-new', component: RouteRecordView, meta: adminOnly },
  { path: '/routes/:id/edit', name: 'route-edit', component: RouteRecordView, meta: adminOnly },
  { path: '/routes/:id', name: 'route-show', component: RouteRecordView },

  { path: '/my-logbook', name: 'logbook-list', component: LogbookView },
  { path: '/my-logbook/new', name: 'attempt-new', component: LogbookRecordView },
  { path: '/my-logbook/:id/edit', name: 'attempt-edit', component: LogbookRecordView },
  { path: '/my-logbook/:id', name: 'attempt-show', component: LogbookRecordView },

  { path: '/equipment', name: 'equipment', component: EquipmentView },
  { path: '/equipment/new', name: 'equipment-new', component: EquipmentRecordView, meta: adminOnly },
  { path: '/equipment/borrowing', name: 'equipment-borrowing', component: MyBorrowingsView, meta: { requiresAccount: true } },
  { path: '/equipment/:id', name: 'equipment-show', component: EquipmentRecordView },
  { path: '/equipment/:id/edit', name: 'equipment-edit', component: EquipmentRecordView, meta: adminOnly },

  { path: '/admin', name: 'admin', component: AdminView, meta: adminOnly },
  { path: '/admin/users', name: 'admin-users', component: AdminUsersView, meta: adminOnly },

  { path: '/auth', name: 'login', component: LoginView },
  { path: '/signup', name: 'signup', component: SignupView },
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || (to.path !== from.path ? { top: 0 } : undefined);
  },
})

router.beforeEach(async to => {
  if (!to.meta.requiresAdmin && !to.meta.requiresAccount) return

  try {
    await loadCurrentUser()
  } catch {
    return { name: 'login' }
  }

  if (!currentUser.value) return { name: 'login' }
  if (to.meta.requiresAdmin && !isAdministrator.value) return '/'
})

export default router
