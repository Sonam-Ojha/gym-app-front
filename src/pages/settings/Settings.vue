<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '@/api/axios'
import { sendBirthdayNow } from '@/api/promos'
import { useToast } from '@/composables/useToast'
import { Save, Loader2, Settings2, Bell, Gift } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'

const toast = useToast()
const loading = ref(true)
const saving  = ref(false)
const activeTab = ref('general')
const upcomingBirthdays = ref([])
const birthdaySending = ref(null)

const settings = reactive({
  gym_name: '', gym_address: '', gym_phone: '', gym_email: '', currency_symbol: '₹',
  birthday_wishes_enabled: 'true',
  birthday_channels: [],
  expiry_reminder_days: '7,3,1',
  expiry_reminder_channels: [],
})

function parseChannels(val) {
  if (!val) return []
  try { return JSON.parse(val) } catch { return [] }
}

onMounted(async () => {
  try {
    const res = await api.get('/settings')
    const data = res.data.data
    const flat = { ...data.general, ...data.notifications }
    Object.keys(settings).forEach(k => {
      if (flat[k] !== undefined) settings[k] = flat[k]
    })
    settings.birthday_channels = parseChannels(flat.birthday_channels)
    settings.expiry_reminder_channels = parseChannels(flat.expiry_reminder_channels)

    const mbRes = await api.get('/members', { params: { per_page: 100 } })
    const today = new Date()
    upcomingBirthdays.value = (mbRes.data.data || [])
      .filter(m => m.date_of_birth)
      .map(m => {
        const dob = new Date(m.date_of_birth)
        const next = new Date(today.getFullYear(), dob.getMonth(), dob.getDate())
        if (next < today) next.setFullYear(today.getFullYear() + 1)
        const days = Math.round((next - today) / 86400000)
        return { ...m, daysUntil: days, dobFormatted: dob.toLocaleDateString('en-IN', { day:'2-digit', month:'short' }) }
      })
      .filter(m => m.daysUntil <= 7)
      .sort((a, b) => a.daysUntil - b.daysUntil)
  } catch { toast.error('Failed to load settings.') }
  finally { loading.value = false }
})

function toggleChannel(key, ch) {
  const arr = settings[key]
  const i = arr.indexOf(ch)
  if (i === -1) arr.push(ch)
  else arr.splice(i, 1)
}

async function save() {
  saving.value = true
  try {
    const payload = { ...settings }
    payload.birthday_channels = JSON.stringify(settings.birthday_channels)
    payload.expiry_reminder_channels = JSON.stringify(settings.expiry_reminder_channels)
    await api.put('/settings', { settings: payload })
    toast.success('Settings saved.')
  } catch { toast.error('Failed to save settings.') }
  finally { saving.value = false }
}

async function handleSendBirthday(memberId) {
  birthdaySending.value = memberId
  try {
    await sendBirthdayNow(memberId)
    toast.success('Birthday wish sent!')
  } catch (err) { toast.error(err.response?.data?.message || 'Failed to send.') }
  finally { birthdaySending.value = null }
}
</script>

<template>
  <div class="max-w-3xl">
    <div class="page-header flex items-center justify-between">
      <div>
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Manage gym configuration and notifications.</p>
      </div>
      <button @click="save" class="btn-primary flex items-center gap-2" :disabled="saving">
        <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
        <Save v-else class="w-4 h-4" />
        {{ saving ? 'Saving...' : 'Save Settings' }}
      </button>
    </div>

    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <template v-else>
      <div class="flex gap-1 border-b border-gray-200 mb-6">
        <button @click="activeTab = 'general'"
          :class="['flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
            activeTab==='general' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700']">
          <Settings2 class="w-4 h-4" /> General
        </button>
        <button @click="activeTab = 'notifications'"
          :class="['flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
            activeTab==='notifications' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700']">
          <Bell class="w-4 h-4" /> Notifications
        </button>
      </div>

      <!-- GENERAL -->
      <div v-if="activeTab === 'general'" class="card space-y-4">
        <h3 class="font-semibold text-gray-900 flex items-center gap-2"><Settings2 class="w-4 h-4 text-primary-600" /> General Settings</h3>
        <div><label class="label">Gym Name</label><input v-model="settings.gym_name" type="text" class="input" /></div>
        <div><label class="label">Address</label><textarea v-model="settings.gym_address" class="input h-16 resize-none" /></div>
        <div class="grid grid-cols-2 gap-4">
          <div><label class="label">Phone</label><input v-model="settings.gym_phone" type="text" class="input" /></div>
          <div><label class="label">Email</label><input v-model="settings.gym_email" type="email" class="input" /></div>
        </div>
        <div><label class="label">Currency Symbol</label><input v-model="settings.currency_symbol" type="text" class="input w-24" /></div>
      </div>

      <!-- NOTIFICATIONS -->
      <div v-if="activeTab === 'notifications'" class="space-y-5">

        <div class="card space-y-4">
          <h3 class="font-semibold text-gray-900 flex items-center gap-2"><Gift class="w-4 h-4 text-pink-500" /> Birthday Wishes</h3>
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700">Send birthday wishes automatically</p>
              <p class="text-xs text-gray-400 mt-0.5">Runs daily at 8:00 AM via scheduler</p>
            </div>
            <button @click="settings.birthday_wishes_enabled = settings.birthday_wishes_enabled === 'true' ? 'false' : 'true'"
              :class="['relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                settings.birthday_wishes_enabled === 'true' ? 'bg-primary-600' : 'bg-gray-300']">
              <span :class="['inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow',
                settings.birthday_wishes_enabled === 'true' ? 'translate-x-6' : 'translate-x-1']" />
            </button>
          </div>
          <div v-if="settings.birthday_wishes_enabled === 'true'">
            <label class="label">Send via</label>
            <div class="flex gap-4 mt-1">
              <label v-for="ch in ['email','sms','push']" :key="ch" class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" :checked="settings.birthday_channels.includes(ch)"
                  @change="toggleChannel('birthday_channels', ch)"
                  class="w-4 h-4 text-primary-600 rounded" />
                <span class="text-sm text-gray-700">{{ ch === 'push' ? 'Push Notification' : ch.toUpperCase() }}</span>
              </label>
            </div>
            <div class="mt-3 bg-pink-50 border border-pink-200 rounded-lg p-3 text-sm text-pink-800">
              <strong>Preview:</strong> "Happy Birthday [Name]! 🎂 Wishing you a great year ahead from {{ settings.gym_name || 'FitZone Gym' }}."
            </div>
          </div>
        </div>

        <div class="card space-y-4">
          <h3 class="font-semibold text-gray-900 flex items-center gap-2"><Bell class="w-4 h-4 text-orange-500" /> Membership Expiry Reminders</h3>
          <div>
            <label class="label">Reminder days before expiry (comma-separated)</label>
            <input v-model="settings.expiry_reminder_days" type="text" class="input w-48" placeholder="7,3,1" />
          </div>
          <div>
            <label class="label">Send via</label>
            <div class="flex gap-4 mt-1">
              <label v-for="ch in ['email','sms','push']" :key="ch" class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" :checked="settings.expiry_reminder_channels.includes(ch)"
                  @change="toggleChannel('expiry_reminder_channels', ch)"
                  class="w-4 h-4 text-primary-600 rounded" />
                <span class="text-sm text-gray-700">{{ ch === 'push' ? 'Push Notification' : ch.toUpperCase() }}</span>
              </label>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Gift class="w-4 h-4 text-pink-500" /> Upcoming Birthdays (Next 7 Days)</h3>
          <div v-if="upcomingBirthdays.length" class="overflow-x-auto">
            <table class="table">
              <thead><tr><th>Member</th><th>Birthday</th><th>Days Left</th><th>Action</th></tr></thead>
              <tbody>
                <tr v-for="m in upcomingBirthdays" :key="m.id">
                  <td class="font-medium">{{ m.user?.name }}</td>
                  <td>{{ m.dobFormatted }}</td>
                  <td>
                    <span v-if="m.daysUntil === 0" class="badge badge-green">Today! 🎂</span>
                    <span v-else class="text-sm text-gray-600">{{ m.daysUntil }} day{{ m.daysUntil !== 1 ? 's' : '' }}</span>
                  </td>
                  <td>
                    <button @click="handleSendBirthday(m.id)" :disabled="birthdaySending === m.id"
                      class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-pink-50 text-pink-700 hover:bg-pink-100 disabled:opacity-50 border border-pink-200">
                      <Loader2 v-if="birthdaySending === m.id" class="w-3 h-3 animate-spin" />
                      <Gift v-else class="w-3 h-3" />
                      Send Now
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="text-sm text-gray-400 text-center py-6">No upcoming birthdays in the next 7 days.</p>
        </div>
      </div>
    </template>
  </div>
</template>