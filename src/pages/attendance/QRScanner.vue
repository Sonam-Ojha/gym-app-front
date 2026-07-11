<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { qrCheckin } from '@/api/attendance'
import { useToast } from '@/composables/useToast'
import { QrCode, CheckCircle, XCircle, RefreshCw, Keyboard } from 'lucide-vue-next'

const toast = useToast()
const scanning = ref(false)
const result = ref(null)
const error = ref(null)
const manualToken = ref('')
const showManual = ref(false)
const scannerDivId = 'qr-reader'
let html5QrCode = null

async function processToken(token) {
  result.value = null
  error.value = null
  try {
    const res = await qrCheckin(token)
    result.value = res.data
  } catch (err) {
    error.value = err.response?.data?.message || 'Check-in failed.'
    toast.error(error.value)
  }
}

async function startScanner() {
  try {
    const { Html5Qrcode } = await import('html5-qrcode')
    html5QrCode = new Html5Qrcode(scannerDivId)
    await html5QrCode.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      async (decodedText) => {
        await html5QrCode.stop()
        scanning.value = false
        await processToken(decodedText)
      },
      () => {}
    )
    scanning.value = true
  } catch (err) {
    toast.error('Camera unavailable. Use manual input.')
    showManual.value = true
  }
}

function resetScan() {
  result.value = null
  error.value = null
  manualToken.value = ''
}

onUnmounted(async () => {
  if (html5QrCode && scanning.value) {
    try { await html5QrCode.stop() } catch {}
  }
})
</script>

<template>
  <div class="max-w-lg mx-auto">
    <div class="page-header text-center">
      <h1 class="page-title">QR Scanner</h1>
      <p class="page-subtitle">Scan member QR code for instant check-in/out</p>
    </div>

    <!-- Result Success -->
    <div v-if="result" class="card border-2 border-primary-500 text-center mb-4">
      <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <CheckCircle class="w-8 h-8 text-primary-600" />
      </div>
      <h3 class="font-bold text-gray-900 text-xl">{{ result.data?.member?.user?.name }}</h3>
      <p class="text-gray-500 text-sm mt-1">{{ result.data?.member?.member_code }}</p>
      <div class="mt-3">
        <span :class="['badge text-base px-4 py-1.5', result.data?.action === 'checkin' ? 'badge-green' : 'badge-blue']">
          {{ result.data?.action === 'checkin' ? '✓ Checked In' : '✓ Checked Out' }}
        </span>
      </div>
      <p class="text-sm text-gray-500 mt-2">{{ result.message }}</p>
      <button @click="() => { resetScan(); startScanner() }" class="btn-primary mt-4 w-full">
        <RefreshCw class="w-4 h-4" /> Scan Next
      </button>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="card border-2 border-danger-500 text-center mb-4">
      <XCircle class="w-12 h-12 text-danger-500 mx-auto mb-3" />
      <h3 class="font-bold text-danger-600 text-lg">Check-in Failed</h3>
      <p class="text-gray-600 text-sm mt-1">{{ error }}</p>
      <button @click="() => { resetScan(); startScanner() }" class="btn-primary mt-4 w-full">
        <RefreshCw class="w-4 h-4" /> Try Again
      </button>
    </div>

    <!-- Scanner -->
    <div v-else class="space-y-4">
      <div class="card p-0 overflow-hidden">
        <div id="qr-reader" class="w-full"></div>
        <div v-if="!scanning" class="flex flex-col items-center justify-center h-64 bg-gray-50">
          <QrCode class="w-12 h-12 text-gray-300 mb-4" />
          <button @click="startScanner" class="btn-primary">
            <QrCode class="w-4 h-4" /> Start Camera Scanner
          </button>
        </div>
        <div v-if="scanning" class="p-4 bg-primary-50 text-center">
          <p class="text-primary-700 text-sm font-medium">📷 Scanner active — aim at QR code</p>
        </div>
      </div>

      <div class="text-center">
        <button @click="showManual = !showManual" class="btn-ghost btn-sm text-gray-500">
          <Keyboard class="w-4 h-4" /> Manual token input
        </button>
      </div>

      <div v-if="showManual" class="card">
        <div class="form-group">
          <label class="label">QR Token</label>
          <input v-model="manualToken" type="text" class="input font-mono" placeholder="Paste member QR token..." />
        </div>
        <button @click="processToken(manualToken)" :disabled="!manualToken" class="btn-primary w-full mt-3">
          Check In / Out
        </button>
      </div>
    </div>
  </div>
</template>
