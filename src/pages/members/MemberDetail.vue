<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMember } from '@/api/members'
import { unfreezeMembership } from '@/api/memberships'
import { useToast } from '@/composables/useToast'
import { ArrowLeft, Edit, Snowflake, RefreshCw, UserCheck, Calendar, FileText, Dumbbell, Salad, TrendingUp } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import FreezeModal from '@/components/FreezeModal.vue'
import ProgressTab from '@/pages/members/ProgressTab.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const loading = ref(true)
const unfreezing = ref(false)
const member = ref(null)
const activeTab = ref('profile')
const showFreezeModal = ref(false)

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserCheck },
  { id: 'attendance', label: 'Attendance', icon: Calendar },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'diet', label: 'Diet', icon: Salad },
  { id: 'invoices', label: 'Invoices', icon: FileText },
]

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
    const res = await getMember(route.params.id)
    member.value = res.data.data
  } catch { toast.error('Member not found.') }
  finally { loading.value = false }
}

async function handleUnfreeze() {
  if (!confirm('Unfreeze this membership now? Remaining freeze days will be deducted from the extension.')) return
  unfreezing.value = true
  try {
    await unfreezeMembership(member.value.active_membership.id)
    toast.success('Membership unfrozen successfully.')
    load()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to unfreeze.')
  } finally {
    unfreezing.value = false
  }
}

const statusConfig = {
  active:    { label: 'Active',    cls: 'bg-green-100 text-green-700' },
  frozen:    { label: 'Frozen',    cls: 'bg-blue-100 text-blue-700' },
  expired:   { label: 'Expired',   cls: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelled', cls: 'bg-gray-100 text-gray-600' },
  'no-plan': { label: 'No Plan',   cls: 'bg-yellow-100 text-yellow-700' },
}

function statusBadge(s) { return statusConfig[s] || statusConfig['no-plan'] }

onMounted(load)
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="page-header flex items-center justify-between">
      <div class="flex items-center gap-3">
        <button @click="router.back()" class="btn-ghost p-2"><ArrowLeft class="w-5 h-5" /></button>
        <div>
          <h1 class="page-title">{{ member?.user?.name }}</h1>
          <p class="page-subtitle font-mono text-xs">{{ member?.member_code }}</p>
        </div>
      </div>
      <div class="flex items-center gap-2" v-if="member">
        <button @click="router.push(`/members/${member.id}/edit`)" class="btn-secondary btn-sm">
          <Edit class="w-4 h-4" /> Edit
        </button>
        <button
          v-if="member.active_membership?.status === 'active'"
          @click="showFreezeModal = true"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors">
          <Snowflake class="w-4 h-4" /> Freeze
        </button>
        <button
          v-if="member.active_membership?.status === 'frozen'"
          @click="handleUnfreeze"
          :disabled="unfreezing"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-green-300 text-green-700 bg-green-50 hover:bg-green-100 transition-colors disabled:opacity-50">
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': unfreezing }" />
          {{ unfreezing ? 'Unfreezing...' : 'Unfreeze' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center h-48"><Spinner /></div>

    <template v-else-if="member">
      <!-- Tabs -->
      <div class="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        <button v-for="t in tabs" :key="t.id" @click="activeTab = t.id"
          :class="['flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
            activeTab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700']">
          <component :is="t.icon" class="w-4 h-4" />{{ t.label }}
        </button>
      </div>

      <!-- Profile Tab -->
      <div v-if="activeTab === 'profile'" class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- Left: member card -->
        <div class="card col-span-1">
          <div class="flex flex-col items-center text-center">
            <div class="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-2xl mb-4">
              {{ member.user?.name?.[0] }}
            </div>
            <h3 class="font-bold text-gray-900 text-lg">{{ member.user?.name }}</h3>
            <p class="text-gray-500 text-sm">{{ member.user?.email }}</p>
            <p class="text-gray-500 text-sm">{{ member.user?.phone }}</p>
            <div class="mt-3">
              <span :class="['inline-flex px-3 py-1 rounded-full text-xs font-semibold', statusBadge(member.active_membership?.status || 'no-plan').cls]">
                {{ statusBadge(member.active_membership?.status || 'no-plan').label }}
              </span>
            </div>
          </div>
          <div class="mt-5 space-y-2 text-sm">
            <div class="flex justify-between"><span class="text-gray-500">Gender</span><span class="capitalize font-medium">{{ member.gender || '—' }}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Blood Group</span><span class="font-medium">{{ member.blood_group || '—' }}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Birthday</span><span class="font-medium">{{ fmtDate(member.date_of_birth) }}</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Joined</span><span class="font-medium">{{ fmtDate(member.joined_at) }}</span></div>
          </div>
        </div>

        <!-- Right: membership + freeze info -->
        <div class="col-span-2 space-y-4">
          <div class="card">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-semibold text-gray-900">Current Membership</h4>
              <span v-if="member.active_membership" :class="['inline-flex px-2.5 py-1 rounded-full text-xs font-semibold', statusBadge(member.active_membership.status).cls]">
                {{ statusBadge(member.active_membership.status).label }}
              </span>
            </div>

            <div v-if="member.active_membership" class="space-y-2 text-sm">
              <div class="flex justify-between"><span class="text-gray-500">Plan</span><span class="font-medium">{{ member.active_membership.plan?.name }}</span></div>
              <div class="flex justify-between"><span class="text-gray-500">Start</span><span>{{ fmtDate(member.active_membership.start_date) }}</span></div>
              <div class="flex justify-between">
                <span class="text-gray-500">End</span>
                <span>{{ fmtDate(member.active_membership.end_date) }}
                  <span v-if="member.active_membership.original_end_date" class="text-gray-400 text-xs ml-1">
                    (was {{ fmtDate(member.active_membership.original_end_date) }})
                  </span>
                </span>
              </div>
              <div class="flex justify-between"><span class="text-gray-500">Trainer</span><span>{{ member.active_membership.trainer?.name || 'Not assigned' }}</span></div>
            </div>
            <p v-else class="text-gray-400 text-sm">No active membership.</p>

            <!-- Freeze info card -->
            <div v-if="member.active_membership?.status === 'frozen'" class="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
              <div class="flex items-center gap-2 text-blue-700 font-semibold text-sm">
                <Snowflake class="w-4 h-4" /> Membership is Frozen
              </div>
              <div class="text-sm text-blue-800 space-y-1">
                <p>
                  <span class="text-blue-600">Frozen from:</span>
                  <strong class="ml-1">{{ fmtDate(member.active_membership.freeze_start) }}</strong>
                  <span class="mx-1">to</span>
                  <strong>{{ fmtDate(member.active_membership.freeze_end) }}</strong>
                </p>
                <p v-if="member.active_membership.freeze_reason">
                  <span class="text-blue-600">Reason:</span>
                  <span class="ml-1">{{ member.active_membership.freeze_reason }}</span>
                </p>
              </div>
              <button @click="handleUnfreeze" :disabled="unfreezing"
                class="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-colors">
                <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': unfreezing }" />
                {{ unfreezing ? 'Unfreezing...' : 'Unfreeze Now' }}
              </button>
            </div>
          </div>

          <div class="card" v-if="member.address || member.emergency_contact_name">
            <h4 class="font-semibold text-gray-900 mb-3">Contact & Emergency</h4>
            <div class="space-y-2 text-sm">
              <div v-if="member.address"><span class="text-gray-500">Address: </span>{{ member.address }}</div>
              <div v-if="member.emergency_contact_name">
                <span class="text-gray-500">Emergency Contact: </span>{{ member.emergency_contact_name }} — {{ member.emergency_contact_phone }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Attendance Tab -->
      <div v-if="activeTab === 'attendance'" class="card p-0 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100"><h3 class="font-semibold">Attendance History</h3></div>
        <div v-if="member.attendance?.length">
          <div class="table-container">
            <table class="table">
              <thead><tr><th>Check-in</th><th>Check-out</th><th>Method</th><th>Duration</th></tr></thead>
              <tbody>
                <tr v-for="a in member.attendance" :key="a.id">
                  <td>{{ fmtDate(a.check_in_at) }} {{ fmtTime(a.check_in_at) }}</td>
                  <td>{{ a.check_out_at ? fmtTime(a.check_out_at) : '—' }}</td>
                  <td class="capitalize">{{ a.check_in_method }}</td>
                  <td>
                    <span v-if="a.check_out_at">
                      {{ Math.round((new Date(a.check_out_at) - new Date(a.check_in_at)) / 60000) }} min
                    </span>
                    <span v-else class="badge badge-green">In gym</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <p v-else class="px-6 py-8 text-gray-400 text-sm text-center">No attendance records.</p>
      </div>

      <!-- Invoices Tab -->
      <div v-if="activeTab === 'invoices'" class="card p-0 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100"><h3 class="font-semibold">Invoice History</h3></div>
        <p class="px-6 py-8 text-gray-400 text-sm text-center">Go to Billing section to view invoices.</p>
      </div>

      <!-- Progress Tab -->
      <ProgressTab v-if="activeTab === 'progress'" :member-id="member.id" />

      <!-- Placeholder tabs -->
      <div v-if="['workout', 'diet'].includes(activeTab)" class="card text-center py-12">
        <p class="text-gray-400">{{ activeTab === 'workout' ? 'Workout plan data will appear here.' : 'Diet plan data will appear here.' }}</p>
      </div>
    </template>

    <!-- Freeze Modal -->
    <FreezeModal
      v-if="member?.active_membership"
      v-model="showFreezeModal"
      :membership="member.active_membership"
      @success="load"
    />
  </div>
</template>