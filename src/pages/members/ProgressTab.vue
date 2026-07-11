<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend
} from 'chart.js'
import { getProgress, addProgress, deleteProgress, getPhotos, uploadPhoto, deletePhoto } from '@/api/progress'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { ChevronDown, ChevronUp, Trash2, Upload, X, ZoomIn, TrendingUp, TrendingDown, Minus } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const props = defineProps({ memberId: { type: [String, Number], required: true } })

const auth = useAuthStore()
const toast = useToast()
const canEdit = computed(() => auth.hasRole('super_admin', 'admin', 'trainer'))

// ── State ──
const loading = ref(true)
const records = ref([])
const chartData = ref([])
const showAdvanced = ref(false)
const saving = ref(false)

const photoGroups = ref([])
const photosLoading = ref(false)
const uploadingPhoto = ref(false)
const lightboxPhoto = ref(null)

const today = new Date().toISOString().split('T')[0]

const form = ref({
  recorded_at: today, weight_kg: '', height_cm: '',
  body_fat_percent: '', chest_cm: '', waist_cm: '',
  hips_cm: '', arms_cm: '', thighs_cm: '', notes: '',
})
const photoForm = ref({ photo: null, photo_type: 'front', recorded_at: today })
const photoInputRef = ref(null)

// ── Load data ──
async function load() {
  loading.value = true
  try {
    const res = await getProgress(props.memberId)
    records.value = res.data.data.records
    chartData.value = res.data.data.chart
  } catch { toast.error('Failed to load progress data.') }
  finally { loading.value = false }
}

async function loadPhotos() {
  photosLoading.value = true
  try {
    const res = await getPhotos(props.memberId)
    photoGroups.value = res.data.data
  } catch { toast.error('Failed to load photos.') }
  finally { photosLoading.value = false }
}

onMounted(() => { load(); loadPhotos() })

// ── Chart config ──
const chartConfig = computed(() => {
  const labels = chartData.value.map(d => d.date)
  return {
    labels,
    datasets: [
      {
        label: 'Weight (kg)',
        data: chartData.value.map(d => d.weight),
        borderColor: '#1D9E75',
        backgroundColor: 'rgba(29,158,117,0.1)',
        yAxisID: 'y',
        tension: 0.4,
        pointRadius: 4,
      },
      {
        label: 'BMI',
        data: chartData.value.map(d => d.bmi),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.1)',
        yAxisID: 'y1',
        tension: 0.4,
        pointRadius: 4,
        borderDash: [4, 4],
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'top' } },
  scales: {
    y:  { type: 'linear', display: true, position: 'left',  title: { display: true, text: 'Weight (kg)' } },
    y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'BMI' }, grid: { drawOnChartArea: false } },
  },
}

// ── Submit measurement ──
async function submitProgress() {
  if (!form.value.weight_kg || !form.value.recorded_at) {
    toast.error('Weight and date are required.')
    return
  }
  saving.value = true
  try {
    const payload = Object.fromEntries(
      Object.entries(form.value).filter(([, v]) => v !== '' && v !== null)
    )
    await addProgress(props.memberId, payload)
    toast.success('Progress recorded.')
    form.value = { recorded_at: today, weight_kg: '', height_cm: '', body_fat_percent: '', chest_cm: '', waist_cm: '', hips_cm: '', arms_cm: '', thighs_cm: '', notes: '' }
    load()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Failed to save.')
  } finally { saving.value = false }
}

// ── Delete measurement ──
async function handleDelete(id) {
  if (!confirm('Delete this progress record?')) return
  try {
    await deleteProgress(id)
    toast.success('Record deleted.')
    load()
  } catch { toast.error('Failed to delete.') }
}

// ── Change indicator ──
function weightChange(i) {
  if (i >= records.value.length - 1) return null
  const diff = parseFloat(records.value[i].weight_kg) - parseFloat(records.value[i + 1].weight_kg)
  return { diff: Math.abs(diff).toFixed(1), dir: diff < 0 ? 'down' : diff > 0 ? 'up' : 'same' }
}

// ── Photo upload ──
function onPhotoChange(e) { photoForm.value.photo = e.target.files[0] }

async function submitPhoto() {
  if (!photoForm.value.photo) { toast.error('Select a photo first.'); return }
  uploadingPhoto.value = true
  try {
    const fd = new FormData()
    fd.append('photo', photoForm.value.photo)
    fd.append('photo_type', photoForm.value.photo_type)
    fd.append('recorded_at', photoForm.value.recorded_at)
    await uploadPhoto(props.memberId, fd)
    toast.success('Photo uploaded.')
    photoForm.value.photo = null
    if (photoInputRef.value) photoInputRef.value.value = ''
    loadPhotos()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Upload failed.')
  } finally { uploadingPhoto.value = false }
}

async function handleDeletePhoto(id) {
  if (!confirm('Delete this photo?')) return
  try {
    await deletePhoto(id)
    toast.success('Photo deleted.')
    loadPhotos()
  } catch { toast.error('Failed to delete photo.') }
}

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>

<template>
  <div class="space-y-6">

    <!-- ── ADD MEASUREMENT FORM (admin/trainer only) ── -->
    <div v-if="canEdit" class="card">
      <h4 class="font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <span class="w-6 h-6 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold">+</span>
        Log New Measurement
      </h4>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label class="label">Date <span class="text-red-500">*</span></label>
          <input v-model="form.recorded_at" type="date" class="input" :max="today" />
        </div>
        <div>
          <label class="label">Weight (kg) <span class="text-red-500">*</span></label>
          <input v-model="form.weight_kg" type="number" step="0.1" class="input" placeholder="e.g. 72.5" />
        </div>
        <div>
          <label class="label">Height (cm)</label>
          <input v-model="form.height_cm" type="number" step="0.1" class="input" placeholder="e.g. 175" />
        </div>
        <div>
          <label class="label">Body Fat (%)</label>
          <input v-model="form.body_fat_percent" type="number" step="0.1" class="input" placeholder="e.g. 18.5" />
        </div>
      </div>

      <!-- Advanced fields toggle -->
      <button @click="showAdvanced = !showAdvanced"
        class="mt-3 flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 font-medium">
        <component :is="showAdvanced ? ChevronUp : ChevronDown" class="w-3.5 h-3.5" />
        {{ showAdvanced ? 'Hide' : 'Show' }} body measurements
      </button>

      <div v-if="showAdvanced" class="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div><label class="label">Chest (cm)</label><input v-model="form.chest_cm" type="number" step="0.1" class="input" /></div>
        <div><label class="label">Waist (cm)</label><input v-model="form.waist_cm" type="number" step="0.1" class="input" /></div>
        <div><label class="label">Hips (cm)</label><input v-model="form.hips_cm" type="number" step="0.1" class="input" /></div>
        <div><label class="label">Arms (cm)</label><input v-model="form.arms_cm" type="number" step="0.1" class="input" /></div>
        <div><label class="label">Thighs (cm)</label><input v-model="form.thighs_cm" type="number" step="0.1" class="input" /></div>
        <div class="col-span-2 sm:col-span-5">
          <label class="label">Notes</label>
          <textarea v-model="form.notes" class="input h-16 resize-none" placeholder="Any observations..." />
        </div>
      </div>

      <div class="mt-4 flex justify-end">
        <button @click="submitProgress" :disabled="saving"
          class="btn-primary flex items-center gap-2">
          <span v-if="saving" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          {{ saving ? 'Saving...' : 'Save Measurement' }}
        </button>
      </div>
    </div>

    <!-- ── WEIGHT / BMI CHART ── -->
    <div class="card">
      <h4 class="font-semibold text-gray-900 mb-4">Weight & BMI Trend</h4>
      <div v-if="loading" class="flex justify-center h-40 items-center"><Spinner /></div>
      <div v-else-if="chartData.length >= 2">
        <Line :data="chartConfig" :options="chartOptions" class="max-h-64" />
      </div>
      <div v-else class="flex flex-col items-center justify-center h-40 text-gray-400 text-sm">
        <TrendingUp class="w-10 h-10 mb-2 opacity-30" />
        Need at least 2 records to show chart
      </div>
    </div>

    <!-- ── MEASUREMENTS HISTORY TABLE ── -->
    <div class="card p-0 overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-100">
        <h4 class="font-semibold text-gray-900">Measurement History</h4>
      </div>
      <div v-if="loading" class="flex justify-center h-24 items-center"><Spinner /></div>
      <div v-else-if="records.length" class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Weight</th>
              <th>BMI</th>
              <th>Waist</th>
              <th>Body Fat</th>
              <th>Recorded by</th>
              <th>Notes</th>
              <th v-if="canEdit"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(rec, i) in records" :key="rec.id">
              <td class="whitespace-nowrap font-medium">{{ fmtDate(rec.recorded_at) }}</td>
              <td>
                <span class="font-semibold">{{ rec.weight_kg }} kg</span>
                <span v-if="weightChange(i)" class="ml-1 text-xs">
                  <span v-if="weightChange(i).dir === 'down'" class="text-green-600 flex items-center gap-0.5 inline-flex">
                    <TrendingDown class="w-3 h-3" />{{ weightChange(i).diff }}
                  </span>
                  <span v-else-if="weightChange(i).dir === 'up'" class="text-red-500 flex items-center gap-0.5 inline-flex">
                    <TrendingUp class="w-3 h-3" />{{ weightChange(i).diff }}
                  </span>
                  <span v-else class="text-gray-400"><Minus class="w-3 h-3 inline" /></span>
                </span>
              </td>
              <td>{{ rec.bmi ?? '—' }}</td>
              <td>{{ rec.waist_cm ? rec.waist_cm + ' cm' : '—' }}</td>
              <td>{{ rec.body_fat_percent ? rec.body_fat_percent + '%' : '—' }}</td>
              <td class="text-gray-500 text-sm">{{ rec.recorded_by?.name ?? '—' }}</td>
              <td class="max-w-[160px] truncate text-gray-500 text-sm">{{ rec.notes || '—' }}</td>
              <td v-if="canEdit">
                <button @click="handleDelete(rec.id)" class="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="px-6 py-10 text-center text-gray-400 text-sm">No progress records yet.</p>
    </div>

    <!-- ── PROGRESS PHOTOS ── -->
    <div class="card">
      <h4 class="font-semibold text-gray-900 mb-4">Progress Photos</h4>

      <!-- Upload form (admin/trainer only) -->
      <div v-if="canEdit" class="bg-gray-50 rounded-xl p-4 mb-5 border border-dashed border-gray-300">
        <p class="text-sm font-medium text-gray-700 mb-3">Upload Photo</p>
        <div class="flex flex-wrap gap-3 items-end">
          <div>
            <label class="label">Date</label>
            <input v-model="photoForm.recorded_at" type="date" class="input w-36" :max="today" />
          </div>
          <div>
            <label class="label">Type</label>
            <select v-model="photoForm.photo_type" class="input w-28">
              <option value="front">Front</option>
              <option value="back">Back</option>
              <option value="side">Side</option>
            </select>
          </div>
          <div class="flex-1 min-w-[180px]">
            <label class="label">Photo (max 5MB)</label>
            <input ref="photoInputRef" type="file" accept="image/*" @change="onPhotoChange"
              class="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer" />
          </div>
          <button @click="submitPhoto" :disabled="uploadingPhoto || !photoForm.photo"
            class="btn-primary flex items-center gap-2 h-9">
            <span v-if="uploadingPhoto" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <Upload v-else class="w-4 h-4" />
            {{ uploadingPhoto ? 'Uploading...' : 'Upload' }}
          </button>
        </div>
      </div>

      <!-- Photos grouped by date -->
      <div v-if="photosLoading" class="flex justify-center h-24 items-center"><Spinner /></div>
      <div v-else-if="photoGroups.length" class="space-y-6">
        <div v-for="group in photoGroups" :key="group.raw_date">
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{{ group.date }}</p>
          <div class="grid grid-cols-3 gap-3">
            <div v-for="photo in group.photos" :key="photo.id"
              class="relative group rounded-xl overflow-hidden aspect-square bg-gray-100">
              <img :src="photo.url" loading="lazy"
                :alt="photo.photo_type"
                class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button @click="lightboxPhoto = photo.url"
                  class="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white">
                  <ZoomIn class="w-4 h-4 text-gray-700" />
                </button>
                <button v-if="canEdit" @click="handleDeletePhoto(photo.id)"
                  class="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center hover:bg-white">
                  <Trash2 class="w-4 h-4 text-red-500" />
                </button>
              </div>
              <span class="absolute bottom-1 left-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded capitalize">
                {{ photo.photo_type }}
              </span>
            </div>
          </div>
        </div>
      </div>
      <p v-else-if="!photosLoading" class="text-center text-gray-400 text-sm py-8">No progress photos yet.</p>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="lightboxPhoto" class="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        @click.self="lightboxPhoto = null">
        <button @click="lightboxPhoto = null"
          class="absolute top-4 right-4 w-9 h-9 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white">
          <X class="w-5 h-5" />
        </button>
        <img :src="lightboxPhoto" class="max-w-full max-h-[90vh] rounded-xl object-contain" />
      </div>
    </Teleport>

  </div>
</template>