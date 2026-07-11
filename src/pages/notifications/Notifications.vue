<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import api from '@/api/axios'
import { getPromos, createPromo, sendPromoNow, deletePromo, getNotificationLog } from '@/api/promos'
import { useToast } from '@/composables/useToast'
import { Send, Trash2, Bell, History, List, Loader2, RefreshCw } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'

const toast = useToast()
const activeTab = ref('send')
const tabs = [
  { id: 'send',    label: 'Send Promo',    icon: Send },
  { id: 'history', label: 'Promo History', icon: History },
  { id: 'log',     label: 'Notification Log', icon: List },
]

// ── SEND PROMO ──
const plans = ref([])
const sendForm = ref({
  title: '', message: '', target: 'all', plan_id: null,
  channels: ['email'], scheduled_at: '',
})
const sending = ref(false)
const smsWarning = computed(() => sendForm.value.message.length > 160)

async function submitPromo() {
  if (!sendForm.value.title || !sendForm.value.message) {
    toast.error('Title and message are required.'); return
  }
  if (!sendForm.value.channels.length) {
    toast.error('Select at least one channel.'); return
  }
  sending.value = true
  try {
    const payload = { ...sendForm.value }
    if (!payload.scheduled_at) delete payload.scheduled_at
    if (payload.target !== 'plan') delete payload.plan_id
    await createPromo(payload)
    toast.success(payload.scheduled_at ? 'Promo scheduled.' : 'Promo queued for sending.')
    sendForm.value = { title: '', message: '', target: 'all', plan_id: null, channels: ['email'], scheduled_at: '' }
    loadPromos()
    activeTab.value = 'history'
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to send promo.')
  } finally { sending.value = false }
}

function toggleChannel(ch) {
  const i = sendForm.value.channels.indexOf(ch)
  if (i === -1) sendForm.value.channels.push(ch)
  else sendForm.value.channels.splice(i, 1)
}

// ── PROMO HISTORY ──
const promos = ref([])
const promosLoading = ref(false)
let pollTimer = null

async function loadPromos() {
  promosLoading.value = true
  try {
    const res = await getPromos()
    promos.value = res.data.data
  } catch { toast.error('Failed to load promos.') }
  finally { promosLoading.value = false }
}

async function handleSendNow(id) {
  try {
    await sendPromoNow(id)
    toast.success('Promo queued.')
    pollUntilSent(id)
  } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
}

async function handleDelete(id) {
  if (!confirm('Delete this promo?')) return
  try {
    await deletePromo(id)
    toast.success('Promo deleted.')
    promos.value = promos.value.filter(p => p.id !== id)
  } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete.') }
}

function pollUntilSent(id) {
  clearInterval(pollTimer)
  pollTimer = setInterval(async () => {
    try {
      const res = await api.get(`/promos/${id}`)
      const updated = res.data.data
      const idx = promos.value.findIndex(p => p.id === id)
      if (idx !== -1) promos.value[idx] = updated
      if (['sent', 'failed'].includes(updated.status)) clearInterval(pollTimer)
    } catch { clearInterval(pollTimer) }
  }, 3000)
}

onUnmounted(() => clearInterval(pollTimer))

const statusConfig = {
  draft:     { cls: 'bg-gray-100 text-gray-600', label: 'Draft' },
  scheduled: { cls: 'bg-blue-100 text-blue-700', label: 'Scheduled' },
  sending:   { cls: 'bg-yellow-100 text-yellow-700', label: 'Sending...' },
  sent:      { cls: 'bg-green-100 text-green-700', label: 'Sent' },
  failed:    { cls: 'bg-red-100 text-red-700', label: 'Failed' },
}

// ── NOTIFICATION LOG ──
const logs = ref([])
const logMeta = ref({})
const logLoading = ref(false)
const logFilters = ref({ type: '', channel: '', status: '', from: '', to: '' })

async function loadLog(page = 1) {
  logLoading.value = true
  try {
    const res = await getNotificationLog({ ...logFilters.value, page })
    logs.value = res.data.data
    logMeta.value = res.data.meta
  } catch { toast.error('Failed to load log.') }
  finally { logLoading.value = false }
}

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(() => { loadPromos(); loadLog(); api.get('/plans').then(r => plans.value = r.data.data) })
</script>

<template>
  <div>
    <div class="page-header">
      <h1 class="page-title flex items-center gap-2"><Bell class="w-6 h-6 text-primary-600" /> Notifications</h1>
      <p class="page-subtitle">Send promotional messages and manage notification history.</p>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 border-b border-gray-200 mb-6">
      <button v-for="t in tabs" :key="t.id" @click="activeTab = t.id"
        :class="['flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
          activeTab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700']">
        <component :is="t.icon" class="w-4 h-4" /> {{ t.label }}
      </button>
    </div>

    <!-- ── SEND PROMO TAB ── -->
    <div v-if="activeTab === 'send'" class="max-w-2xl space-y-5">
      <div class="card space-y-4">
        <h3 class="font-semibold text-gray-900">Compose Promotional Message</h3>

        <div>
          <label class="label">Title <span class="text-red-500">*</span></label>
          <input v-model="sendForm.title" type="text" class="input" placeholder="e.g. Diwali Special Offer!" />
        </div>

        <div>
          <label class="label flex justify-between">
            <span>Message <span class="text-red-500">*</span></span>
            <span :class="['text-xs', smsWarning ? 'text-red-500 font-semibold' : 'text-gray-400']">
              {{ sendForm.message.length }}/160 chars
              <span v-if="smsWarning"> — SMS will be truncated</span>
            </span>
          </label>
          <textarea v-model="sendForm.message" class="input h-28 resize-none"
            placeholder="Write your promotional message here..." />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Target Audience</label>
            <select v-model="sendForm.target" class="input">
              <option value="all">All Members</option>
              <option value="active">Active Members</option>
              <option value="expiring">Expiring in 7 days</option>
              <option value="plan">Specific Plan</option>
            </select>
          </div>
          <div v-if="sendForm.target === 'plan'">
            <label class="label">Select Plan</label>
            <select v-model="sendForm.plan_id" class="input">
              <option :value="null">-- Choose Plan --</option>
              <option v-for="p in plans" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </div>
        </div>

        <div>
          <label class="label">Channels</label>
          <div class="flex gap-4 mt-1">
            <label v-for="ch in ['email','sms','push']" :key="ch" class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" :checked="sendForm.channels.includes(ch)"
                @change="toggleChannel(ch)"
                class="w-4 h-4 text-primary-600 rounded border-gray-300" />
              <span class="text-sm font-medium capitalize text-gray-700">{{ ch === 'push' ? 'Push Notification' : ch.toUpperCase() }}</span>
            </label>
          </div>
        </div>

        <div>
          <label class="label">Schedule for Later <span class="text-gray-400 text-xs">(leave empty to send now)</span></label>
          <input v-model="sendForm.scheduled_at" type="datetime-local" class="input w-64" />
        </div>

        <div class="flex justify-end">
          <button @click="submitPromo" :disabled="sending"
            class="btn-primary flex items-center gap-2">
            <Loader2 v-if="sending" class="w-4 h-4 animate-spin" />
            <Send v-else class="w-4 h-4" />
            {{ sending ? 'Sending...' : sendForm.scheduled_at ? 'Schedule' : 'Send Now' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ── PROMO HISTORY TAB ── -->
    <div v-if="activeTab === 'history'">
      <div class="flex justify-end mb-3">
        <button @click="loadPromos" class="btn-secondary btn-sm flex items-center gap-1">
          <RefreshCw class="w-3.5 h-3.5" /> Refresh
        </button>
      </div>
      <div class="card p-0 overflow-hidden">
        <div v-if="promosLoading" class="flex justify-center h-24 items-center"><Spinner /></div>
        <div v-else-if="promos.length" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr><th>Title</th><th>Target</th><th>Channels</th><th>Sent Count</th><th>Sent At</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in promos" :key="p.id">
                <td class="font-medium max-w-[160px] truncate">{{ p.title }}</td>
                <td class="capitalize">{{ p.target }}</td>
                <td>
                  <span v-for="ch in (p.channels || [])" :key="ch"
                    class="inline-block bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded mr-1 capitalize">{{ ch }}</span>
                </td>
                <td>{{ p.sent_count }}</td>
                <td class="text-sm text-gray-500">{{ p.sent_at ? fmtDate(p.sent_at) : '—' }}</td>
                <td>
                  <span :class="['inline-flex px-2 py-0.5 rounded-full text-xs font-semibold', statusConfig[p.status]?.cls]">
                    {{ statusConfig[p.status]?.label }}
                    <span v-if="p.status === 'sending'" class="ml-1 inline-block w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                  </span>
                </td>
                <td class="flex gap-1">
                  <button v-if="!['sent','sending'].includes(p.status)" @click="handleSendNow(p.id)"
                    class="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg" title="Send Now">
                    <Send class="w-4 h-4" />
                  </button>
                  <button v-if="p.status !== 'sent'" @click="handleDelete(p.id)"
                    class="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="text-center text-gray-400 text-sm px-6 py-10">No promos yet.</p>
      </div>
    </div>

    <!-- ── NOTIFICATION LOG TAB ── -->
    <div v-if="activeTab === 'log'">
      <!-- Filters -->
      <div class="card mb-4">
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label class="label">Type</label>
            <select v-model="logFilters.type" class="input" @change="loadLog()">
              <option value="">All</option>
              <option value="birthday">Birthday</option>
              <option value="promo">Promo</option>
              <option value="expiry_reminder">Expiry Reminder</option>
              <option value="general">General</option>
            </select>
          </div>
          <div>
            <label class="label">Channel</label>
            <select v-model="logFilters.channel" class="input" @change="loadLog()">
              <option value="">All</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="push">Push</option>
            </select>
          </div>
          <div>
            <label class="label">Status</label>
            <select v-model="logFilters.status" class="input" @change="loadLog()">
              <option value="">All</option>
              <option value="sent">Sent</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div><label class="label">From</label><input v-model="logFilters.from" type="date" class="input" @change="loadLog()" /></div>
          <div><label class="label">To</label><input v-model="logFilters.to" type="date" class="input" @change="loadLog()" /></div>
        </div>
      </div>

      <div class="card p-0 overflow-hidden">
        <div v-if="logLoading" class="flex justify-center h-24 items-center"><Spinner /></div>
        <div v-else-if="logs.length" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr><th>Member</th><th>Type</th><th>Channel</th><th>Message</th><th>Status</th><th>Sent At</th></tr>
            </thead>
            <tbody>
              <tr v-for="l in logs" :key="l.id">
                <td class="font-medium">{{ l.member?.user?.name ?? '—' }}</td>
                <td><span class="badge badge-blue capitalize">{{ l.type.replace('_',' ') }}</span></td>
                <td class="capitalize">{{ l.channel }}</td>
                <td class="max-w-[200px] truncate text-sm text-gray-500">{{ l.message }}</td>
                <td>
                  <span :class="l.status === 'sent' ? 'badge badge-green' : 'badge badge-red'">
                    {{ l.status }}
                  </span>
                </td>
                <td class="text-sm text-gray-500 whitespace-nowrap">{{ fmtDate(l.sent_at) }}</td>
              </tr>
            </tbody>
          </table>
          <!-- Pagination -->
          <div v-if="logMeta.total > 20" class="px-4 py-3 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
            <span>{{ logMeta.total }} records</span>
            <div class="flex gap-1">
              <button v-for="p in Math.ceil(logMeta.total / 20)" :key="p"
                @click="loadLog(p)"
                :class="['px-2.5 py-1 rounded text-xs font-medium', logMeta.current_page === p ? 'bg-primary-600 text-white' : 'hover:bg-gray-100']">
                {{ p }}
              </button>
            </div>
          </div>
        </div>
        <p v-else class="text-center text-gray-400 text-sm px-6 py-10">No notification logs found.</p>
      </div>
    </div>
  </div>
</template>