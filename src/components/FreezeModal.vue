<script setup>
import { ref, computed } from 'vue'
import { freezeMembership } from '@/api/memberships'
import { useToast } from '@/composables/useToast'
import { Snowflake, Loader2, X } from 'lucide-vue-next'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  membership: { type: Object, required: true },
})
const emit = defineEmits(['update:modelValue', 'success'])

const toast = useToast()
const loading = ref(false)
const form = ref({ freeze_start: '', freeze_end: '', freeze_reason: '' })

const today = new Date().toISOString().split('T')[0]

const freezeDays = computed(() => {
  if (!form.value.freeze_start || !form.value.freeze_end) return 0
  const s = new Date(form.value.freeze_start)
  const e = new Date(form.value.freeze_end)
  return Math.max(0, Math.round((e - s) / 86400000))
})

const newEndDate = computed(() => {
  if (!freezeDays.value || !props.membership?.end_date) return null
  const d = new Date(props.membership.end_date)
  d.setDate(d.getDate() + freezeDays.value)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
})

function close() {
  form.value = { freeze_start: '', freeze_end: '', freeze_reason: '' }
  emit('update:modelValue', false)
}

async function submit() {
  if (!form.value.freeze_start || !form.value.freeze_end) {
    toast.error('Please select freeze start and end dates.')
    return
  }
  loading.value = true
  try {
    await freezeMembership(props.membership.id, form.value)
    toast.success('Membership frozen successfully.')
    emit('success')
    close()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to freeze membership.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/50" @click="close" />
      <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Snowflake class="w-4 h-4 text-blue-600" />
            </div>
            <h3 class="font-bold text-gray-900">Freeze Membership</h3>
          </div>
          <button @click="close" class="p-1 rounded-lg hover:bg-gray-100 text-gray-400">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="px-6 py-5 space-y-4">
          <div class="bg-gray-50 rounded-lg px-4 py-3 text-sm">
            <span class="text-gray-500">Current end date: </span>
            <span class="font-semibold text-gray-900">
              {{ new Date(membership.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Freeze Start <span class="text-red-500">*</span></label>
              <input v-model="form.freeze_start" type="date" class="input" :min="today" />
            </div>
            <div>
              <label class="label">Freeze End <span class="text-red-500">*</span></label>
              <input v-model="form.freeze_end" type="date" class="input" :min="form.freeze_start || today" />
            </div>
          </div>

          <div>
            <label class="label">Reason <span class="text-gray-400 text-xs">(optional)</span></label>
            <textarea v-model="form.freeze_reason" class="input h-20 resize-none"
              placeholder="e.g. Travelling, Injury, Medical leave..." />
          </div>

          <div v-if="freezeDays > 0" class="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm space-y-1">
            <p class="text-blue-800">
              <span class="font-semibold">Freeze duration:</span> {{ freezeDays }} day{{ freezeDays !== 1 ? 's' : '' }}
            </p>
            <p class="text-blue-800">
              <span class="font-semibold">New end date:</span> {{ newEndDate }}
              <span class="text-blue-500 text-xs ml-1">(extended by {{ freezeDays }} days)</span>
            </p>
          </div>
        </div>

        <div class="flex gap-3 px-6 pb-6 justify-end">
          <button @click="close" class="btn-secondary" :disabled="loading">Cancel</button>
          <button @click="submit" :disabled="loading || !form.freeze_start || !form.freeze_end"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <Snowflake v-else class="w-4 h-4" />
            {{ loading ? 'Freezing...' : 'Freeze Membership' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>