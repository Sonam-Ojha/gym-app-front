<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getTrainers, createTrainer, deleteTrainer } from '@/api/trainers'
import { useToast } from '@/composables/useToast'
import { Plus, Eye, Trash2, UserCheck, Loader2 } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'

const router = useRouter()
const toast = useToast()
const loading = ref(false)
const saving = ref(false)
const trainers = ref([])
const meta = ref({ total: 0, per_page: 20, current_page: 1 })
const showModal = ref(false)
const errors = ref({})
const form = ref({ name: '', email: '', phone: '', password: '', specialization: '', experience_years: 0, shift_start: '06:00', shift_end: '14:00', salary: '', bio: '' })

async function load(page = 1) {
  loading.value = true
  try {
    const res = await getTrainers({ page })
    trainers.value = res.data.data
    meta.value = res.data.meta
  } catch { toast.error('Failed to load trainers.') }
  finally { loading.value = false }
}

async function submit() {
  errors.value = {}
  if (!form.value.name) { errors.value.name = 'Name is required.'; return }
  if (!form.value.email) { errors.value.email = 'Email is required.'; return }
  saving.value = true
  const payload = {
    ...form.value,
    specialization: form.value.specialization ? form.value.specialization.split(',').map(s => s.trim()).filter(Boolean) : [],
  }
  try {
    await createTrainer(payload)
    toast.success('Trainer created.')
    showModal.value = false
    load()
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) errors.value = data.errors
    else toast.error(data?.message || 'Failed to create.')
  } finally { saving.value = false }
}

async function handleDelete(t) {
  if (!confirm(`Deactivate trainer "${t.user?.name}"?`)) return
  try { await deleteTrainer(t.id); toast.success('Trainer deactivated.'); load() }
  catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Trainers</h1><p class="page-subtitle">Manage trainer profiles and assignments.</p></div>
      <button @click="showModal = true" class="btn-primary"><Plus class="w-4 h-4" /> Add Trainer</button>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else class="card p-0 overflow-hidden">
      <div class="table-container">
        <table class="table">
          <thead><tr><th>Trainer</th><th>Specialization</th><th>Experience</th><th>Shift</th><th>Actions</th></tr></thead>
          <tbody>
            <tr v-for="t in trainers" :key="t.id">
              <td>
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-xs">{{ t.user?.name?.[0] }}</div>
                  <div>
                    <p class="font-medium">{{ t.user?.name }}</p>
                    <p class="text-xs text-gray-500">{{ t.user?.email }}</p>
                  </div>
                </div>
              </td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <span v-for="s in t.specialization" :key="s" class="badge badge-blue">{{ s }}</span>
                </div>
              </td>
              <td>{{ t.experience_years }} yrs</td>
              <td>{{ t.shift_start }} – {{ t.shift_end }}</td>
              <td>
                <div class="flex gap-1">
                  <button @click="router.push(`/trainers/${t.id}`)" class="btn-ghost btn-sm"><Eye class="w-4 h-4" /></button>
                  <button @click="handleDelete(t)" class="btn-ghost btn-sm text-danger-600"><Trash2 class="w-4 h-4" /></button>
                </div>
              </td>
            </tr>
            <tr v-if="!trainers.length"><td colspan="5" class="text-center text-gray-400 py-8">No trainers.</td></tr>
          </tbody>
        </table>
      </div>
      <Pagination :meta="meta" @page="load" />
    </div>

    <Modal :open="showModal" title="Add Trainer" size="lg" @close="showModal = false">
      <form @submit.prevent="submit" class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label class="label">Full Name *</label>
          <input v-model="form.name" type="text" class="input" />
          <p v-if="errors.name" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.name) ? errors.name[0] : errors.name }}</p>
        </div>
        <div class="form-group">
          <label class="label">Email *</label>
          <input v-model="form.email" type="email" class="input" />
          <p v-if="errors.email" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.email) ? errors.email[0] : errors.email }}</p>
        </div>
        <div class="form-group">
          <label class="label">Phone</label>
          <input v-model="form.phone" type="tel" class="input" />
        </div>
        <div class="form-group">
          <label class="label">Password *</label>
          <input v-model="form.password" type="password" class="input" placeholder="Min 8 chars" />
        </div>
        <div class="form-group col-span-2">
          <label class="label">Specialization (comma-separated)</label>
          <input v-model="form.specialization" type="text" class="input" placeholder="Weight Training, Yoga, CrossFit" />
        </div>
        <div class="form-group">
          <label class="label">Experience (years)</label>
          <input v-model.number="form.experience_years" type="number" class="input" min="0" />
        </div>
        <div class="form-group">
          <label class="label">Salary (₹)</label>
          <input v-model="form.salary" type="number" class="input" min="0" />
        </div>
        <div class="form-group">
          <label class="label">Shift Start</label>
          <input v-model="form.shift_start" type="time" class="input" />
        </div>
        <div class="form-group">
          <label class="label">Shift End</label>
          <input v-model="form.shift_end" type="time" class="input" />
        </div>
        <div class="form-group col-span-2">
          <label class="label">Bio</label>
          <textarea v-model="form.bio" class="input h-16 resize-none" placeholder="Brief bio..."></textarea>
        </div>
        <div class="col-span-2 flex justify-end gap-3">
          <button type="button" @click="showModal = false" class="btn-secondary">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <Loader2 v-if="saving" class="w-4 h-4 animate-spin" /> {{ saving ? 'Creating...' : 'Create Trainer' }}
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
