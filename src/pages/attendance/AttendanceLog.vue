<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getAttendance, getTodayAttendance, manualCheckin, checkout } from '@/api/attendance'
import { useToast } from '@/composables/useToast'
import { UserCheck, Users, LogIn, LogOut, Search, RefreshCw } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Modal from '@/components/ui/Modal.vue'

const toast = useToast()
const loading = ref(false)
const records = ref([])
const meta = ref({ total: 0, per_page: 20, current_page: 1 })
const today = ref({ count: 0, currently_in: 0, records: [] })
const showCheckinModal = ref(false)
const checkinMemberId = ref('')
const checkinLoading = ref(false)
const filters = reactive({ from: new Date().toISOString().slice(0,10), to: new Date().toISOString().slice(0,10), page: 1 })

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
function fmtTime(d) {
  if (!d) return '—'
  return new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

async function load() {
  loading.value = true
  try {
    const [attendRes, todayRes] = await Promise.all([
      getAttendance(filters),
      getTodayAttendance(),
    ])
    records.value = attendRes.data.data
    meta.value = attendRes.data.meta
    today.value = todayRes.data.data
  } catch { toast.error('Failed to load attendance.') }
  finally { loading.value = false }
}

async function handleManualCheckin() {
  if (!checkinMemberId.value) return
  checkinLoading.value = true
  try {
    await manualCheckin(Number(checkinMemberId.value))
    toast.success('Member checked in.')
    showCheckinModal.value = false
    checkinMemberId.value = ''
    load()
  } catch (err) { toast.error(err.response?.data?.message || 'Checkin failed.') }
  finally { checkinLoading.value = false }
}

async function handleCheckout(id) {
  try { await checkout(id); toast.success('Checked out.'); load() }
  catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
}

function onPage(page) { filters.page = page; load() }

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Attendance</h1><p class="page-subtitle">Track member check-ins and check-outs.</p></div>
      <div class="flex gap-2">
        <button @click="load" class="btn-secondary btn-sm"><RefreshCw class="w-4 h-4" /> Refresh</button>
        <button @click="showCheckinModal = true" class="btn-primary btn-sm"><LogIn class="w-4 h-4" /> Manual Check-in</button>
      </div>
    </div>

    <!-- Today stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="stat-card">
        <div class="stat-icon bg-primary-50"><Users class="w-5 h-5 text-primary-600" /></div>
        <div><p class="stat-label">Today's Check-ins</p><p class="stat-value">{{ today.count }}</p></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon bg-blue-50"><UserCheck class="w-5 h-5 text-blue-600" /></div>
        <div><p class="stat-label">Currently In Gym</p><p class="stat-value">{{ today.currently_in }}</p></div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card mb-4 flex flex-wrap gap-3">
      <div class="form-group">
        <label class="label">From</label>
        <input v-model="filters.from" type="date" class="input" @change="load" />
      </div>
      <div class="form-group">
        <label class="label">To</label>
        <input v-model="filters.to" type="date" class="input" @change="load" />
      </div>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
      <div v-else>
        <div class="table-container">
          <table class="table">
            <thead><tr><th>Member</th><th>Check-in</th><th>Check-out</th><th>Method</th><th>Duration</th><th>Action</th></tr></thead>
            <tbody>
              <tr v-for="r in records" :key="r.id">
                <td>
                  <div>
                    <p class="font-medium">{{ r.member?.user?.name }}</p>
                    <p class="text-xs text-gray-500">{{ r.member?.member_code }}</p>
                  </div>
                </td>
                <td>{{ fmtDate(r.check_in_at) }} {{ fmtTime(r.check_in_at) }}</td>
                <td>{{ r.check_out_at ? fmtTime(r.check_out_at) : '—' }}</td>
                <td><span class="badge badge-gray capitalize">{{ r.check_in_method }}</span></td>
                <td>
                  <span v-if="r.check_out_at">{{ Math.round((new Date(r.check_out_at) - new Date(r.check_in_at)) / 60000) }} min</span>
                  <span v-else class="badge badge-green">In gym</span>
                </td>
                <td>
                  <button v-if="!r.check_out_at" @click="handleCheckout(r.id)" class="btn-secondary btn-sm">
                    <LogOut class="w-3.5 h-3.5" /> Check-out
                  </button>
                </td>
              </tr>
              <tr v-if="!records.length"><td colspan="6" class="text-center text-gray-400 py-8">No records found.</td></tr>
            </tbody>
          </table>
        </div>
        <Pagination :meta="meta" @page="onPage" />
      </div>
    </div>

    <Modal :open="showCheckinModal" title="Manual Check-in" @close="showCheckinModal = false">
      <div class="space-y-4">
        <div class="form-group">
          <label class="label">Member ID</label>
          <input v-model="checkinMemberId" type="number" class="input" placeholder="Enter member ID..." />
        </div>
        <div class="flex gap-3 justify-end">
          <button @click="showCheckinModal = false" class="btn-secondary">Cancel</button>
          <button @click="handleManualCheckin" class="btn-primary" :disabled="checkinLoading">
            {{ checkinLoading ? 'Checking in...' : 'Check In' }}
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>
