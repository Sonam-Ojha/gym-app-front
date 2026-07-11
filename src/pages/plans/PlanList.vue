<script setup>
import { ref, onMounted } from 'vue'
import { getPlans, createPlan, updatePlan, deletePlan } from '@/api/plans'
import { useToast } from '@/composables/useToast'
import { Plus, Edit, Trash2, CheckCircle, Loader2 } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'

const toast = useToast()
const loading = ref(false)
const saving = ref(false)
const plans = ref([])
const showModal = ref(false)
const editingPlan = ref(null)
const form = ref({ name: '', description: '', duration_days: 30, price: '', features: '', is_active: true })
const errors = ref({})

async function load() {
  loading.value = true
  try { plans.value = (await getPlans()).data.data }
  catch { toast.error('Failed to load plans.') }
  finally { loading.value = false }
}

function openCreate() {
  editingPlan.value = null
  form.value = { name: '', description: '', duration_days: 30, price: '', features: '', is_active: true }
  errors.value = {}
  showModal.value = true
}

function openEdit(plan) {
  editingPlan.value = plan
  form.value = {
    name: plan.name, description: plan.description || '',
    duration_days: plan.duration_days, price: plan.price,
    features: Array.isArray(plan.features) ? plan.features.join('\n') : '',
    is_active: plan.is_active,
  }
  errors.value = {}
  showModal.value = true
}

async function submit() {
  errors.value = {}
  if (!form.value.name) { errors.value.name = 'Name is required.'; return }
  if (!form.value.price) { errors.value.price = 'Price is required.'; return }
  saving.value = true
  const payload = {
    ...form.value,
    features: form.value.features ? form.value.features.split('\n').map(s => s.trim()).filter(Boolean) : [],
  }
  try {
    if (editingPlan.value) {
      await updatePlan(editingPlan.value.id, payload)
      toast.success('Plan updated.')
    } else {
      await createPlan(payload)
      toast.success('Plan created.')
    }
    showModal.value = false
    load()
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) errors.value = data.errors
    else toast.error(data?.message || 'Failed to save plan.')
  } finally { saving.value = false }
}

async function handleDelete(plan) {
  if (!confirm(`Delete plan "${plan.name}"?`)) return
  try { await deletePlan(plan.id); toast.success('Plan deleted.'); load() }
  catch (err) { toast.error(err.response?.data?.message || 'Cannot delete.') }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Membership Plans</h1><p class="page-subtitle">Manage pricing and plan features.</p></div>
      <button @click="openCreate" class="btn-primary"><Plus class="w-4 h-4" /> New Plan</button>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="plan in plans" :key="plan.id" class="card relative">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h3 class="font-bold text-gray-900 text-lg">{{ plan.name }}</h3>
            <p class="text-sm text-gray-500">{{ plan.duration_days }} days</p>
          </div>
          <span :class="['badge', plan.is_active ? 'badge-green' : 'badge-gray']">{{ plan.is_active ? 'Active' : 'Inactive' }}</span>
        </div>
        <p class="text-3xl font-bold text-primary-600 mb-1">₹{{ Number(plan.price).toLocaleString('en-IN') }}</p>
        <p class="text-sm text-gray-500 mb-4">{{ plan.description }}</p>
        <ul v-if="plan.features?.length" class="space-y-1.5 mb-4">
          <li v-for="f in plan.features" :key="f" class="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle class="w-3.5 h-3.5 text-primary-500 flex-shrink-0" /> {{ f }}
          </li>
        </ul>
        <div class="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <button @click="openEdit(plan)" class="btn-secondary btn-sm flex-1"><Edit class="w-3.5 h-3.5" /> Edit</button>
          <button @click="handleDelete(plan)" class="btn-ghost btn-sm text-danger-600 hover:bg-danger-50"><Trash2 class="w-3.5 h-3.5" /></button>
        </div>
      </div>
      <div v-if="!plans.length" class="col-span-3 text-center text-gray-400 py-16">No plans yet. Create one!</div>
    </div>

    <Modal :open="showModal" :title="editingPlan ? 'Edit Plan' : 'New Plan'" @close="showModal = false">
      <form @submit.prevent="submit" class="space-y-4">
        <div class="form-group">
          <label class="label">Plan Name *</label>
          <input v-model="form.name" type="text" class="input" placeholder="e.g. Monthly" />
          <p v-if="errors.name" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.name) ? errors.name[0] : errors.name }}</p>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="form-group">
            <label class="label">Duration (days) *</label>
            <input v-model.number="form.duration_days" type="number" class="input" min="1" />
          </div>
          <div class="form-group">
            <label class="label">Price (₹) *</label>
            <input v-model="form.price" type="number" class="input" step="0.01" min="0" />
            <p v-if="errors.price" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.price) ? errors.price[0] : errors.price }}</p>
          </div>
        </div>
        <div class="form-group">
          <label class="label">Description</label>
          <textarea v-model="form.description" class="input h-16 resize-none" placeholder="Short description..."></textarea>
        </div>
        <div class="form-group">
          <label class="label">Features (one per line)</label>
          <textarea v-model="form.features" class="input h-24 resize-none" placeholder="Gym Access&#10;Free WiFi&#10;Locker Room"></textarea>
        </div>
        <div class="flex items-center gap-2">
          <input id="is_active" v-model="form.is_active" type="checkbox" class="rounded" />
          <label for="is_active" class="text-sm text-gray-700">Active (visible to staff)</label>
        </div>
        <div class="flex gap-3 justify-end pt-2">
          <button type="button" @click="showModal = false" class="btn-secondary">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="saving">
            <Loader2 v-if="saving" class="w-4 h-4 animate-spin" /> {{ saving ? 'Saving...' : 'Save Plan' }}
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
