import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/explore/HomeView.vue'
import ClimbingAreasView from '../views/climbing-areas/ClimbingAreasView.vue'
import ClimbingAreaCrudView from '../views/climbing-areas/ClimbingAreaCrudView.vue'
import EquipmentView from '../views/equipment/EquipmentView.vue'
import RoutesView from '../views/routes/RoutesView.vue'
import RouteCrudView from '../views/routes/RouteCrudView.vue'
import LogbookView from '../views/logbook/LogbookView.vue'
import LogbookCrudView from '../views/logbook/LogbookCrudView.vue'
import EquipmentCrudView from '../views/equipment/EquipmentCrudView.vue'
import MyBorrowingsView from '../views/equipment/MyBorrowingsView.vue'
import LoginView from '../views/auth/LoginView.vue'
import SignupView from '../views/auth/SignupView.vue'
import AdminView from '../views/admin/AdminView.vue'
import AdminUsersView from '../views/admin/AdminUsersView.vue'
import { currentGuest, currentUser, isAdministrator, loadCurrentUser } from '../api'

const adminOnly = { requiresAdmin: true }

const routes = [
  { path: '/', component: HomeView },

  { path: '/climbing-areas', name: 'areas-list', component: ClimbingAreasView },
  { path: '/climbing-areas/new', name: 'area-new', component: ClimbingAreaCrudView, meta: adminOnly },
  { path: '/climbing-areas/:id/edit', name: 'area-edit', component: ClimbingAreaCrudView, meta: adminOnly },
  { path: '/climbing-areas/:id', name: 'area-show', component: ClimbingAreaCrudView },

  { path: '/routes', redirect: '/routes/list/all' },
  { path: '/routes/list/all', name: 'routes-list', component: RoutesView },
  { path: '/routes/new', name: 'route-new', component: RouteCrudView, meta: adminOnly },
  { path: '/routes/:id/edit', name: 'route-edit', component: RouteCrudView, meta: adminOnly },
  { path: '/routes/:id', name: 'route-show', component: RouteCrudView },

  { path: '/my-logbook', name: 'logbook-list', component: LogbookView },
  { path: '/my-logbook/new', name: 'attempt-new', component: LogbookCrudView },
  { path: '/my-logbook/:id/edit', name: 'attempt-edit', component: LogbookCrudView },
  { path: '/my-logbook/:id', name: 'attempt-show', component: LogbookCrudView },

  { path: '/equipment', name: 'equipment', component: EquipmentView },
  { path: '/equipment/new', name: 'equipment-new', component: EquipmentCrudView, meta: adminOnly },
  { path: '/equipment/borrowing', name: 'equipment-borrowing', component: MyBorrowingsView, meta: { requiresAccount: true, allowsGuest: true } },
  { path: '/equipment/:id', name: 'equipment-show', component: EquipmentCrudView },
  { path: '/equipment/:id/edit', name: 'equipment-edit', component: EquipmentCrudView, meta: adminOnly },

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

  const guestAllowed = to.meta.allowsGuest && Boolean(currentGuest.value)
  if (!currentUser.value && !guestAllowed) return { name: 'login' }
  if (to.meta.requiresAdmin && !isAdministrator.value) return '/'
})

export default router
