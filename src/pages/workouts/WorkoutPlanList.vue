<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getWorkoutPlans, createWorkoutPlan } from '@/api/workouts'
import { getMembers } from '@/api/members'
import { useToast } from '@/composables/useToast'
import { Plus, Eye, Dumbbell, Loader2 } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'

const router = useRouter()
const toast = useToast()
const loading = ref(false)
const saving = ref(false)
const plans = ref([])
const members = ref([])
const meta = ref({ total: 0, per_page: 20, current_page: 1 })
const showModal = ref(false)
const errors = ref({})
const form = ref({ member_id: '', title: '', goal: 'general_fitness', start_date: new Date().toISOString().slice(0,10), notes: '' })
const goals = ['weight_loss', 'muscle_gain', 'endurance', 'flexibility', 'general_fitness']

async function load(page = 1) {
  loading.value = true
  try {
    const res = await getWorkoutPlans({ page })
    plans.value = res.data.data
    meta.value = res.data.meta
  } catch { toast.error('Failed to load.') }
  finally { loading.value = false }
}

async function loadMembers() {
  try { members.value = (await getMembers({ per_page: 100 })).data.data } catch {}
}

async function submit() {
  errors.value = {}
  if (!form.value.member_id) { errors.value.member_id = 'Select a member.'; return }
  if (!form.value.title) { errors.value.title = 'Title is required.'; return }
  saving.value = true
  try {
    const res = await createWorkoutPlan(form.value)
    toast.success('Workout plan created.')
    showModal.value = false
    router.push(`/workouts/${res.data.data.id}`)
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) errors.value = data.errors
    else toast.error(data?.message || 'Failed.')
  } finally { saving.value = false }
}

onMounted(() => { load(); loadMembers() })
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Workout Plans</h1><p class="page-subtitle">Create and manage workout programs.</p></div>
      <button @click="showModal = true" class="btn-primary"><Plus class="w-4 h-4" /> New Plan</button>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else class="card p-0 overflow-hidden">
      <div class="table-container">
        <table class="table">
          <thead><tr><th>Plan</th><th>Member</th><th>Goal</th><th>Start Date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            <tr v-for="p in plans" :key="p.id">
              <td><p class="font-medium">{{ p.title }}</p></td>
              <td>{{ p.member?.user?.name }}</td>
              <td class="capitalize">{{ p.goal?.replace('_', ' ') }}</td>
              <td>{{ p.start_date }}</td>
              <td><span :class="['badge', p.is_active ? 'badge-green' : 'badge-gray']">{{ p.is_active ? 'Active' : 'Inactive' }}</span></td>
              <td><button @click="router.push(`/workouts/${p.id}`)" class="btn-ghost btn-sm"><Eye class="w-4 h-4" /></button></td>
            </tr>
            <tr v-if="!plans.length"><td colspan="6" class="text-center text-gray-400 py-8">No workout plans.</td></tr>
          </tbody>
        </table>
      </div>
      <Pagination :meta="meta" @page="load" />
    </div>

    <Modal :open="showModal" title="New Workout Plan" @close="showModal = false">
      <form @submit.prevent="submit" class="space-y-4">
        <div class="form-group">
          <label class="label">Member *</label>
          <select v-model="form.member_id" class="input">
            <option value="">Select member...</option>
            <option v-for="m in members" :key="m.id" :value="m.id">{{ m.user?.name }} ({{ m.member_code }})</option>
          </select>
          <p v-if="errors.member_id" class="text-xs text-danger-600 mt-1">{{ errors.member_id }}</p>
        </div>
        <div class="form-group">
          <label class="label">Plan Title *</label>
          <input v-model="form.title" type="text" class="input" placeholder="e.g. 12-Week Muscle Builder" />
          <p v-if="errors.title" class="text-xs text-danger-600 mt-1">{{ errors.title }}</p>
        </div>
        <div class="form-group">
          <label class="label">Goal</label>
          <select v-model="form.goal" class="input">
            <option v-for="g in goals" :key="g" :value="g">{{ g.replace(/_/g, ' ') }}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="label">Start Date</label>
          <input v-model="form.start_date" type="date" class="input" />
        </div>
        <div class="flex gap-3 justify-end">
          <button type="button" @click="showModal = false" class="btn-secondary">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <Loader2 v-if="saving" class="w-4 h-4 animate-spin" /> Create Plan
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
