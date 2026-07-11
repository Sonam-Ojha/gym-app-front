<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getWorkoutPlan, addWorkoutDay, updateWorkoutDay } from '@/api/workouts'
import { useToast } from '@/composables/useToast'
import { ArrowLeft, Plus, Save, Trash2, GripVertical } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import Modal from '@/components/ui/Modal.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const loading = ref(true)
const plan = ref(null)
const showDayModal = ref(false)
const dayForm = ref({ day_name: 'monday', body_part: '', notes: '', exercises: [] })
const dayLoading = ref(false)
const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

function addExercise() {
  dayForm.value.exercises.push({ exercise_name: '', sets: 3, reps: '12-15', weight_kg: '', rest_seconds: 60, notes: '', sort_order: dayForm.value.exercises.length })
}
function removeExercise(i) { dayForm.value.exercises.splice(i, 1) }

async function load() {
  loading.value = true
  try {
    const res = await getWorkoutPlan(route.params.id)
    plan.value = res.data.data
  } catch { toast.error('Plan not found.') }
  finally { loading.value = false }
}

async function saveDay() {
  dayLoading.value = true
  try {
    await addWorkoutDay(route.params.id, dayForm.value)
    toast.success('Day added.')
    showDayModal.value = false
    dayForm.value = { day_name: 'monday', body_part: '', notes: '', exercises: [] }
    load()
  } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
  finally { dayLoading.value = false }
}

function openAddDay() {
  dayForm.value = { day_name: 'monday', body_part: '', notes: '', exercises: [] }
  addExercise()
  showDayModal.value = true
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center gap-3">
      <button @click="router.back()" class="btn-ghost p-2"><ArrowLeft class="w-5 h-5" /></button>
      <div v-if="plan">
        <h1 class="page-title">{{ plan.title }}</h1>
        <p class="page-subtitle capitalize">{{ plan.goal?.replace(/_/g, ' ') }} · {{ plan.member?.user?.name }}</p>
      </div>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else-if="plan">
      <div class="flex justify-between items-center mb-4">
        <span :class="['badge text-sm px-3 py-1', plan.is_active ? 'badge-green' : 'badge-gray']">{{ plan.is_active ? 'Active' : 'Inactive' }}</span>
        <button @click="openAddDay" class="btn-primary btn-sm"><Plus class="w-4 h-4" /> Add Day</button>
      </div>

      <div class="space-y-4">
        <div v-for="day in plan.days" :key="day.id" class="card">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="font-bold capitalize text-gray-900">{{ day.day_name }}</h3>
              <p class="text-sm text-gray-500">{{ day.body_part || 'Full body' }}</p>
            </div>
          </div>
          <div v-if="day.exercises?.length" class="overflow-x-auto">
            <table class="table">
              <thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>Weight</th><th>Rest</th></tr></thead>
              <tbody>
                <tr v-for="ex in day.exercises" :key="ex.id">
                  <td class="font-medium">{{ ex.exercise_name }}</td>
                  <td>{{ ex.sets }}</td>
                  <td>{{ ex.reps }}</td>
                  <td>{{ ex.weight_kg ? ex.weight_kg + ' kg' : '—' }}</td>
                  <td>{{ ex.rest_seconds ? ex.rest_seconds + 's' : '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="text-sm text-gray-400">No exercises added.</p>
        </div>
        <div v-if="!plan.days?.length" class="text-center card py-12">
          <p class="text-gray-400 mb-4">No workout days yet. Add your first day!</p>
          <button @click="openAddDay" class="btn-primary"><Plus class="w-4 h-4" /> Add Day</button>
        </div>
      </div>

      <Modal :open="showDayModal" title="Add Workout Day" size="xl" @close="showDayModal = false">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="label">Day</label>
              <select v-model="dayForm.day_name" class="input capitalize">
                <option v-for="d in days" :key="d" :value="d">{{ d }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="label">Body Part Focus</label>
              <input v-model="dayForm.body_part" type="text" class="input" placeholder="e.g. Chest & Triceps" />
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium text-sm text-gray-700">Exercises</h4>
              <button type="button" @click="addExercise" class="btn-ghost btn-sm"><Plus class="w-4 h-4" /> Add</button>
            </div>
            <div class="space-y-3">
              <div v-for="(ex, i) in dayForm.exercises" :key="i" class="bg-gray-50 rounded-lg p-3">
                <div class="grid grid-cols-2 md:grid-cols-5 gap-2 items-end">
                  <div class="form-group md:col-span-2">
                    <label class="label text-xs">Exercise Name</label>
                    <input v-model="ex.exercise_name" type="text" class="input text-sm" placeholder="Bench Press" />
                  </div>
                  <div class="form-group">
                    <label class="label text-xs">Sets</label>
                    <input v-model.number="ex.sets" type="number" class="input text-sm" min="1" />
                  </div>
                  <div class="form-group">
                    <label class="label text-xs">Reps</label>
                    <input v-model="ex.reps" type="text" class="input text-sm" placeholder="12-15" />
                  </div>
                  <button @click="removeExercise(i)" type="button" class="btn-ghost btn-sm text-danger-600 mb-1">
                    <Trash2 class="w-4 h-4" />
                  </button>
                  <div class="form-group">
                    <label class="label text-xs">Weight (kg)</label>
                    <input v-model="ex.weight_kg" type="number" class="input text-sm" step="0.5" min="0" />
                  </div>
                  <div class="form-group">
                    <label class="label text-xs">Rest (sec)</label>
                    <input v-model.number="ex.rest_seconds" type="number" class="input text-sm" min="0" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex gap-3 justify-end">
            <button type="button" @click="showDayModal = false" class="btn-secondary">Cancel</button>
            <button @click="saveDay" class="btn-primary" :disabled="dayLoading">
              <Save class="w-4 h-4" /> {{ dayLoading ? 'Saving...' : 'Save Day' }}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  </div>
</template>
