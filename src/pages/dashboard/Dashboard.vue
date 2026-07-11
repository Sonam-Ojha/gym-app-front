<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getDashboardStats } from '@/api/dashboard'
import { useToast } from '@/composables/useToast'
import { Users, Calendar, IndianRupee, AlertTriangle, TrendingUp, Clock } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { Line, Bar } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

const router = useRouter()
const toast = useToast()
const loading = ref(true)
const stats = ref(null)
let pollInterval = null

function fmtCurrency(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}
function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
function daysLeft(d) {
  const diff = Math.ceil((new Date(d) - new Date()) / 86400000)
  return diff <= 0 ? 'Expired' : `${diff} days`
}

async function load() {
  try {
    const res = await getDashboardStats()
    stats.value = res.data.data
  } catch {
    toast.error('Failed to load dashboard.')
  } finally {
    loading.value = false
  }
}

const revenueChartData = () => ({
  labels: stats.value.revenue_chart.map(r => r.label),
  datasets: [{
    label: 'Revenue (₹)',
    data: stats.value.revenue_chart.map(r => r.total),
    borderColor: '#1D9E75',
    backgroundColor: 'rgba(29,158,117,0.08)',
    borderWidth: 2,
    fill: true,
    tension: 0.4,
    pointRadius: 4,
    pointBackgroundColor: '#1D9E75',
  }],
})

const attendanceChartData = () => ({
  labels: stats.value.attendance_chart.map(r => r.label),
  datasets: [{
    label: 'Check-ins',
    data: stats.value.attendance_chart.map(r => r.count),
    backgroundColor: 'rgba(29,158,117,0.7)',
    borderRadius: 6,
    borderSkipped: false,
  }],
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, grid: { color: '#f3f4f6' }, ticks: { color: '#9ca3af', font: { size: 11 } } },
    x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { size: 11 } } },
  },
}

onMounted(() => {
  load()
  pollInterval = setInterval(load, 60000)
})
onUnmounted(() => clearInterval(pollInterval))
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Welcome back! Here's what's happening today.</p>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-64">
      <Spinner size="lg" />
    </div>

    <template v-else-if="stats">
      <!-- Stat Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="stat-card">
          <div class="stat-icon bg-primary-50">
            <Users class="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <p class="stat-label">Active Members</p>
            <p class="stat-value">{{ stats.active_members }}</p>
            <p class="text-xs text-gray-400 mt-0.5">of {{ stats.total_members }} total</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-blue-50">
            <Calendar class="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p class="stat-label">Today's Check-ins</p>
            <p class="stat-value">{{ stats.today_checkins }}</p>
            <p class="text-xs text-gray-400 mt-0.5">as of now</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-warning-50">
            <IndianRupee class="w-6 h-6 text-warning-600" />
          </div>
          <div>
            <p class="stat-label">Monthly Revenue</p>
            <p class="stat-value">{{ fmtCurrency(stats.monthly_revenue) }}</p>
            <p class="text-xs text-gray-400 mt-0.5">this month</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-danger-50">
            <AlertTriangle class="w-6 h-6 text-danger-600" />
          </div>
          <div>
            <p class="stat-label">Expiring Soon</p>
            <p class="stat-value">{{ stats.expiring_this_week }}</p>
            <p class="text-xs text-gray-400 mt-0.5">in next 7 days</p>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div class="card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-gray-900">Revenue (Last 6 Months)</h3>
            <TrendingUp class="w-4 h-4 text-primary-500" />
          </div>
          <div class="h-48">
            <Line v-if="stats.revenue_chart?.length" :data="revenueChartData()" :options="chartOptions" />
            <p v-else class="text-center text-gray-400 text-sm pt-16">No revenue data yet.</p>
          </div>
        </div>
        <div class="card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-gray-900">Daily Attendance (7 Days)</h3>
            <Calendar class="w-4 h-4 text-blue-500" />
          </div>
          <div class="h-48">
            <Bar v-if="stats.attendance_chart?.length" :data="attendanceChartData()" :options="chartOptions" />
            <p v-else class="text-center text-gray-400 text-sm pt-16">No attendance data.</p>
          </div>
        </div>
      </div>

      <!-- Tables -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Expiring memberships -->
        <div class="card p-0 overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 class="font-semibold text-gray-900">Expiring This Week</h3>
            <span class="badge badge-yellow">{{ stats.expiring_memberships?.length }}</span>
          </div>
          <div v-if="stats.expiring_memberships?.length" class="divide-y divide-gray-100">
            <div v-for="m in stats.expiring_memberships" :key="m.id"
              class="px-6 py-3 flex items-center justify-between hover:bg-gray-50">
              <div>
                <p class="text-sm font-medium text-gray-900">{{ m.member?.user?.name }}</p>
                <p class="text-xs text-gray-500">{{ m.plan?.name }}</p>
              </div>
              <div class="text-right">
                <p class="text-xs font-medium text-warning-600">{{ daysLeft(m.end_date) }}</p>
                <p class="text-xs text-gray-400">{{ fmtDate(m.end_date) }}</p>
              </div>
            </div>
          </div>
          <p v-else class="px-6 py-4 text-sm text-gray-400">No memberships expiring this week.</p>
        </div>

        <!-- Recent check-ins -->
        <div class="card p-0 overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 class="font-semibold text-gray-900">Recent Check-ins</h3>
            <Clock class="w-4 h-4 text-gray-400" />
          </div>
          <div v-if="stats.recent_checkins?.length" class="divide-y divide-gray-100">
            <div v-for="a in stats.recent_checkins" :key="a.id"
              class="px-6 py-3 flex items-center justify-between hover:bg-gray-50">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-xs">
                  {{ a.member?.user?.name?.[0] }}
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ a.member?.user?.name }}</p>
                  <p class="text-xs text-gray-500 capitalize">{{ a.check_in_method }} check-in</p>
                </div>
              </div>
              <p class="text-xs text-gray-400">{{ new Date(a.check_in_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }}</p>
            </div>
          </div>
          <p v-else class="px-6 py-4 text-sm text-gray-400">No check-ins today.</p>
        </div>
      </div>
    </template>
  </div>
</template>
