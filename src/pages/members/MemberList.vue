<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getMembers } from '@/api/members'
import { getPlans } from '@/api/plans'
import { useToast } from '@/composables/useToast'
import { Plus, Search, Filter, User, Phone, QrCode, Eye } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import Pagination from '@/components/ui/Pagination.vue'

const router = useRouter()
const toast = useToast()
const loading = ref(false)
const members = ref([])
const plans = ref([])
const meta = ref({ total: 0, per_page: 20, current_page: 1 })
const filters = reactive({ search: '', plan_id: '', expiring_in_days: '', page: 1 })

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function memberStatus(member) {
  const m = member.active_membership
  if (!m) return 'no-plan'
  return m.status
}

function statusClass(member) {
  const s = memberStatus(member)
  if (s === 'active') return 'badge-green'
  if (s === 'expired') return 'badge-red'
  if (s === 'frozen') return 'badge-blue'
  return 'badge-gray'
}

async function load() {
  loading.value = true
  try {
    const res = await getMembers({ ...filters })
    members.value = res.data.data
    meta.value = res.data.meta
  } catch {
    toast.error('Failed to load members.')
  } finally {
    loading.value = false
  }
}

async function loadPlans() {
  try {
    const res = await getPlans({ active: true })
    plans.value = res.data.data
  } catch {}
}

function onPage(page) {
  filters.page = page
  load()
}

let searchTimer = null
function onSearch() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { filters.page = 1; load() }, 400)
}

onMounted(() => {
  load()
  loadPlans()
})
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div>
        <h1 class="page-title">Members</h1>
        <p class="page-subtitle">{{ meta.total }} members total</p>
      </div>
      <button @click="router.push('/members/create')" class="btn-primary">
        <Plus class="w-4 h-4" /> Add Member
      </button>
    </div>

    <!-- Filters -->
    <div class="card mb-4">
      <div class="flex flex-wrap gap-3">
        <div class="relative flex-1 min-w-48">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input v-model="filters.search" @input="onSearch" type="text" placeholder="Search name, phone, code..."
            class="input pl-9" />
        </div>
        <select v-model="filters.plan_id" @change="load" class="input w-auto min-w-36">
          <option value="">All Plans</option>
          <option v-for="p in plans" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
        <select v-model="filters.expiring_in_days" @change="load" class="input w-auto min-w-36">
          <option value="">All Status</option>
          <option value="7">Expiring in 7 days</option>
          <option value="30">Expiring in 30 days</option>
        </select>
      </div>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="flex items-center justify-center h-48">
        <Spinner />
      </div>
      <div v-else>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Code</th>
                <th>Phone</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Expiry</th>
                <th>Trainer</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in members" :key="m.id">
                <td>
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-xs flex-shrink-0">
                      {{ m.user?.name?.[0] }}
                    </div>
                    <div>
                      <p class="font-medium text-gray-900">{{ m.user?.name }}</p>
                      <p class="text-xs text-gray-500">{{ m.user?.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="font-mono text-xs text-gray-500">{{ m.member_code }}</td>
                <td>{{ m.user?.phone || '—' }}</td>
                <td>{{ m.active_membership?.plan?.name || '—' }}</td>
                <td>
                  <span :class="['badge', statusClass(m)]">{{ memberStatus(m).replace('-', ' ') }}</span>
                </td>
                <td class="text-sm">{{ fmtDate(m.active_membership?.end_date) }}</td>
                <td>{{ m.active_membership?.trainer?.name || '—' }}</td>
                <td>
                  <button @click="router.push(`/members/${m.id}`)" class="btn-ghost btn-sm">
                    <Eye class="w-4 h-4" />
                  </button>
                </td>
              </tr>
              <tr v-if="!members.length">
                <td colspan="8" class="text-center text-gray-400 py-8">No members found.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Pagination :meta="meta" @page="onPage" />
      </div>
    </div>
  </div>
</template>
