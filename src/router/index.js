import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/login', component: () => import('@/pages/auth/Login.vue'), meta: { public: true } },
  {
    path: '/',
    component: () => import('@/components/layout/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', component: () => import('@/pages/dashboard/Dashboard.vue'), meta: { requiresAuth: true } },
      // Members
      { path: 'members', component: () => import('@/pages/members/MemberList.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist'] } },
      { path: 'members/create', component: () => import('@/pages/members/MemberCreate.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist'] } },
      { path: 'members/:id', component: () => import('@/pages/members/MemberDetail.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist', 'trainer'] } },
      { path: 'members/:id/edit', component: () => import('@/pages/members/MemberEdit.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist'] } },
      // Plans
      { path: 'plans', component: () => import('@/pages/plans/PlanList.vue'), meta: { roles: ['super_admin', 'admin'] } },
      // Attendance
      { path: 'attendance', component: () => import('@/pages/attendance/AttendanceLog.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist', 'trainer'] } },
      { path: 'attendance/scanner', component: () => import('@/pages/attendance/QRScanner.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist'] } },
      // Billing
      { path: 'billing', component: () => import('@/pages/billing/InvoiceList.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist'] } },
      { path: 'billing/:id', component: () => import('@/pages/billing/InvoiceDetail.vue'), meta: { roles: ['super_admin', 'admin', 'receptionist'] } },
      // Trainers
      { path: 'trainers', component: () => import('@/pages/trainers/TrainerList.vue'), meta: { roles: ['super_admin', 'admin'] } },
      { path: 'trainers/:id', component: () => import('@/pages/trainers/TrainerDetail.vue'), meta: { roles: ['super_admin', 'admin'] } },
      // Workouts
      { path: 'workouts', component: () => import('@/pages/workouts/WorkoutPlanList.vue'), meta: { roles: ['super_admin', 'admin', 'trainer'] } },
      { path: 'workouts/:id', component: () => import('@/pages/workouts/WorkoutPlanBuilder.vue'), meta: { roles: ['super_admin', 'admin', 'trainer'] } },
      // Diet
      { path: 'diet', component: () => import('@/pages/diet/DietPlanList.vue'), meta: { roles: ['super_admin', 'admin', 'trainer'] } },
      // Reports
      { path: 'reports', component: () => import('@/pages/reports/RevenueReport.vue'), meta: { roles: ['super_admin', 'admin'] } },
      { path: 'reports/membership', component: () => import('@/pages/reports/MembershipReport.vue'), meta: { roles: ['super_admin', 'admin'] } },
      { path: 'reports/attendance', component: () => import('@/pages/reports/AttendanceReport.vue'), meta: { roles: ['super_admin', 'admin'] } },
      // Notifications
      { path: 'notifications', component: () => import('@/pages/notifications/Notifications.vue'), meta: { roles: ['super_admin', 'admin'] } },
      // Settings
      { path: 'settings', component: () => import('@/pages/settings/Settings.vue'), meta: { roles: ['super_admin', 'admin'] } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()

  if (to.meta.public) return next()

  if (to.meta.requiresAuth && !auth.isAuthenticated) return next('/login')

  if (to.meta.roles && !to.meta.roles.includes(auth.role)) return next('/dashboard')

  next()
})

export default router
