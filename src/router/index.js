import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/backoffice/DashboardView.vue'
import ResetView from '@/views/backoffice/ResetView.vue'
import ImportView from '@/views/backoffice/ImportView.vue'
import SalariesView from '@/views/frontoffice/SalariesView.vue'
import SalaryDetailView from '@/views/frontoffice/SalaryDetailView.vue'
import SalaryCreatePayView from '@/views/frontoffice/SalaryCreatePayView.vue'

const routes = [
  { path: '/login', component: LoginView },
  { path: '/frontoffice', 
    children: 
    [
      { path: 'salaries', component: SalariesView },
      { path: 'salaries/:id', component: SalaryDetailView },
      { path: 'SalaryCreatePayView', component: SalaryCreatePayView }
    ]
  },
  {
    path: '/backoffice',
    meta: { requiresAuth: true },
    children: [
      { path: 'dashboard', component: DashboardView },
      { path: 'reset', component: ResetView },
      { path: 'import', component: ImportView }
    ]
  },
  { path: '/', redirect: '/login' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  auth.checkSession()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }
})

export default router