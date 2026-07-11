<script setup>
import { ref, onMounted, computed } from 'vue'
import { getRevenueReport } from '@/api/reports'
import { useToast } from '@/composables/useToast'
import { IndianRupee, TrendingUp } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const toast = useToast()
const loading = ref(false)
const data = ref(null)
const year = ref(new Date().getFullYear())
const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

async function load() {
  loading.value = true
  try {
    const res = await getRevenueReport({ period: 'monthly', year: year.value })
    data.value = res.data.data
  } catch { toast.error('Failed to load report.') }
  finally { loading.value = false }
}

const chartData = computed(() => ({
  labels: data.value?.chart?.map(d => d.label) || [],
  datasets: [{
    label: 'Revenue (₹)',
    data: data.value?.chart?.map(d => d.total) || [],
    backgroundColor: 'rgba(29,158,117,0.8)',
    borderRadius: 6,
  }],
}))

const chartOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, grid: { color: '#f3f4f6' }, ticks: { color: '#9ca3af', callback: v => '₹' + v.toLocaleString('en-IN') } },
    x: { grid: { display: false }, ticks: { color: '#9ca3af' } },
  },
}

function fmtCurrency(n) { return '₹' + Number(n || 0).toLocaleString('en-IN') }

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Revenue Report</h1><p class="page-subtitle">Monthly revenue analysis.</p></div>
      <div class="flex items-center gap-2">
        <select v-model="year" @change="load" class="input w-auto">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else-if="data" class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div class="stat-card">
          <div class="stat-icon bg-primary-50"><IndianRupee class="w-5 h-5 text-primary-600" /></div>
          <div><p class="stat-label">Total Revenue {{ year }}</p><p class="stat-value">{{ fmtCurrency(data.total_revenue) }}</p></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-warning-50"><TrendingUp class="w-5 h-5 text-warning-600" /></div>
          <div><p class="stat-label">Pending Revenue</p><p class="stat-value">{{ fmtCurrency(data.pending_revenue) }}</p></div>
        </div>
      </div>
      <div class="card">
        <h3 class="font-semibold text-gray-900 mb-4">Monthly Revenue Breakdown</h3>
        <div class="h-64">
          <Bar v-if="data.chart?.length" :data="chartData" :options="chartOptions" />
          <p v-else class="text-center text-gray-400 pt-20">No revenue data for this year.</p>
        </div>
      </div>
      <div class="card p-0 overflow-hidden">
        <div class="table-container">
          <table class="table">
            <thead><tr><th>Month</th><th>Invoices</th><th>Revenue</th></tr></thead>
            <tbody>
              <tr v-for="row in data.chart" :key="row.label">
                <td class="font-medium">{{ row.label }}</td>
                <td>{{ row.count }}</td>
                <td class="font-semibold text-primary-600">{{ fmtCurrency(row.total) }}</td>
              </tr>
              <tr v-if="!data.chart?.length"><td colspan="3" class="text-center text-gray-400 py-6">No data.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
