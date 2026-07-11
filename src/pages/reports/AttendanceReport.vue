<script setup>
import { ref, onMounted, reactive } from 'vue'
import { getAttendanceReport } from '@/api/reports'
import { useToast } from '@/composables/useToast'
import Spinner from '@/components/ui/Spinner.vue'
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler)

const toast = useToast()
const loading = ref(false)
const data = ref(null)
const filters = reactive({
  from: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
  to: new Date().toISOString().slice(0, 10),
})

const chartData = () => ({
  labels: data.value?.summary?.map(d => d.date) || [],
  datasets: [{
    label: 'Check-ins',
    data: data.value?.summary?.map(d => d.count) || [],
    borderColor: '#1D9E75', backgroundColor: 'rgba(29,158,117,0.08)',
    fill: true, tension: 0.4, pointRadius: 3,
  }],
})

const chartOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true }, x: { grid: { display: false } } },
}

async function load() {
  loading.value = true
  try {
    const res = await getAttendanceReport(filters)
    data.value = res.data.data
  } catch { toast.error('Failed.') }
  finally { loading.value = false }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Attendance Report</h1></div>
      <div class="flex gap-2">
        <input v-model="filters.from" type="date" class="input" @change="load" />
        <input v-model="filters.to" type="date" class="input" @change="load" />
      </div>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else-if="data" class="space-y-4">
      <div class="card">
        <p class="text-3xl font-bold text-primary-600">{{ data.total }}</p>
        <p class="text-gray-500 text-sm mt-1">Total check-ins in selected period</p>
      </div>
      <div class="card">
        <h3 class="font-semibold mb-4">Daily Attendance Trend</h3>
        <div class="h-56">
          <Line v-if="data.summary?.length" :data="chartData()" :options="chartOptions" />
          <p v-else class="text-center text-gray-400 pt-16">No data in this range.</p>
        </div>
      </div>
    </div>
  </div>
</template>
