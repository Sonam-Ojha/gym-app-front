<script setup>
import { ref, onMounted } from 'vue'
import { getDietPlans, createDietPlan, deleteDietPlan } from '@/api/diet'
import { getMembers } from '@/api/members'
import { useToast } from '@/composables/useToast'
import { Plus, Trash2, Salad, Loader2 } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'
import Pagination from '@/components/ui/Pagination.vue'

const toast = useToast()
const loading = ref(false)
const saving = ref(false)
const plans = ref([])
const members = ref([])
const meta = ref({ total: 0, per_page: 20, current_page: 1 })
const showModal = ref(false)
const errors = ref({})
const form = ref({ member_id: '', title: '', daily_calories: '', protein_g: '', carbs_g: '', fats_g: '', notes: '' })

async function load(page = 1) {
  loading.value = true
  try {
    const res = await getDietPlans({ page })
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
    await createDietPlan(form.value)
    toast.success('Diet plan created.')
    showModal.value = false
    load()
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) errors.value = data.errors
    else toast.error(data?.message || 'Failed.')
  } finally { saving.value = false }
}

async function handleDelete(p) {
  if (!confirm(`Delete plan "${p.title}"?`)) return
  try { await deleteDietPlan(p.id); toast.success('Deleted.'); load() }
  catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
}

onMounted(() => { load(); loadMembers() })
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Diet Plans</h1><p class="page-subtitle">Nutritional programs for members.</p></div>
      <button @click="showModal = true" class="btn-primary"><Plus class="w-4 h-4" /> New Diet Plan</button>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="p in plans" :key="p.id" class="card">
        <div class="flex items-start justify-between mb-3">
          <div>
            <h3 class="font-bold text-gray-900">{{ p.title }}</h3>
            <p class="text-sm text-gray-500">{{ p.member?.user?.name }}</p>
          </div>
          <span :class="['badge', p.is_active ? 'badge-green' : 'badge-gray']">{{ p.is_active ? 'Active' : 'Inactive' }}</span>
        </div>
        <div v-if="p.daily_calories" class="grid grid-cols-4 gap-2 text-center mt-3">
          <div class="bg-gray-50 rounded-lg p-2"><p class="text-xs text-gray-500">Calories</p><p class="font-bold text-sm">{{ p.daily_calories }}</p></div>
          <div class="bg-blue-50 rounded-lg p-2"><p class="text-xs text-gray-500">Protein</p><p class="font-bold text-sm text-blue-700">{{ p.protein_g }}g</p></div>
          <div class="bg-yellow-50 rounded-lg p-2"><p class="text-xs text-gray-500">Carbs</p><p class="font-bold text-sm text-yellow-700">{{ p.carbs_g }}g</p></div>
          <div class="bg-red-50 rounded-lg p-2"><p class="text-xs text-gray-500">Fats</p><p class="font-bold text-sm text-red-700">{{ p.fats_g }}g</p></div>
        </div>
        <div class="flex gap-2 mt-4 pt-3 border-t border-gray-100">
          <button @click="handleDelete(p)" class="btn-ghost btn-sm text-danger-600 ml-auto"><Trash2 class="w-4 h-4" /></button>
        </div>
      </div>
      <div v-if="!plans.length" class="col-span-3 text-center text-gray-400 py-16">No diet plans yet.</div>
    </div>

    <Modal :open="showModal" title="New Diet Plan" @close="showModal = false">
      <form @submit.prevent="submit" class="space-y-4">
        <div class="form-group">
          <label class="label">Member *</label>
          <select v-model="form.member_id" class="input">
            <option value="">Select member...</option>
            <option v-for="m in members" :key="m.id" :value="m.id">{{ m.user?.name }}</option>
          </select>
          <p v-if="errors.member_id" class="text-xs text-danger-600 mt-1">{{ errors.member_id }}</p>
        </div>
        <div class="form-group">
          <label class="label">Plan Title *</label>
          <input v-model="form.title" type="text" class="input" placeholder="e.g. Weight Loss Diet" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div class="form-group">
            <label class="label">Daily Calories</label>
            <input v-model.number="form.daily_calories" type="number" class="input" />
          </div>
          <div class="form-group">
            <label class="label">Protein (g)</label>
            <input v-model.number="form.protein_g" type="number" class="input" />
          </div>
          <div class="form-group">
            <label class="label">Carbs (g)</label>
            <input v-model.number="form.carbs_g" type="number" class="input" />
          </div>
          <div class="form-group">
            <label class="label">Fats (g)</label>
            <input v-model.number="form.fats_g" type="number" class="input" />
          </div>
        </div>
        <div class="form-group">
          <label class="label">Notes</label>
          <textarea v-model="form.notes" class="input h-16 resize-none"></textarea>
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
