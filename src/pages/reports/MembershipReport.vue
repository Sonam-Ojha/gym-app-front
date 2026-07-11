<script setup>
import { ref, onMounted } from 'vue'
import { getMembershipReport } from '@/api/reports'
import { useToast } from '@/composables/useToast'
import Spinner from '@/components/ui/Spinner.vue'

const toast = useToast()
const loading = ref(false)
const data = ref(null)
const type = ref('new')

async function load() {
  loading.value = true
  try {
    const res = await getMembershipReport({ type: type.value })
    data.value = res.data.data
  } catch { toast.error('Failed to load.') }
  finally { loading.value = false }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Membership Report</h1></div>
      <select v-model="type" @change="load" class="input w-auto">
        <option value="new">New Members</option>
        <option value="expired">Expired</option>
        <option value="active">Active Count</option>
      </select>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else class="card">
      <div v-if="type === 'active'">
        <p class="text-4xl font-bold text-primary-600">{{ data }}</p>
        <p class="text-gray-500 mt-2">Active memberships currently</p>
      </div>
      <div v-else class="table-container">
        <table class="table">
          <thead><tr><th>Month</th><th>Year</th><th>Count</th></tr></thead>
          <tbody>
            <tr v-for="row in data" :key="`${row.month}-${row.year}`">
              <td>{{ new Date(row.year, row.month - 1).toLocaleString('en-IN', { month: 'long' }) }}</td>
              <td>{{ row.year }}</td>
              <td class="font-semibold">{{ row.count }}</td>
            </tr>
            <tr v-if="!data?.length"><td colspan="3" class="text-center text-gray-400 py-6">No data.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
