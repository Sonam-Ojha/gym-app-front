<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getInvoice, downloadReceipt, createRazorpayOrder, verifyRazorpayPayment } from '@/api/invoices'
import { useToast } from '@/composables/useToast'
import { ArrowLeft, Download, CreditCard } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const loading = ref(true)
const invoice = ref(null)
const payLoading = ref(false)

function fmtCurrency(n) { return '₹' + Number(n || 0).toLocaleString('en-IN') }
function fmtDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }

onMounted(async () => {
  try {
    const res = await getInvoice(route.params.id)
    invoice.value = res.data.data
  } catch { toast.error('Invoice not found.') }
  finally { loading.value = false }
})

async function handleDownload() {
  try {
    const res = await downloadReceipt(invoice.value.id)
    const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
    const a = document.createElement('a')
    a.href = url; a.download = `receipt-${invoice.value.invoice_number}.pdf`; a.click()
    URL.revokeObjectURL(url)
  } catch { toast.error('Failed to download.') }
}

async function handleRazorpay() {
  payLoading.value = true
  try {
    const orderRes = await createRazorpayOrder(invoice.value.id)
    const { order_id, key, amount } = orderRes.data.data
    const options = {
      key,
      amount,
      currency: 'INR',
      order_id,
      name: 'FitZone Gym',
      description: invoice.value.invoice_number,
      handler: async (response) => {
        await verifyRazorpayPayment(response)
        toast.success('Payment successful!')
        const res = await getInvoice(route.params.id)
        invoice.value = res.data.data
      },
      prefill: { name: invoice.value.member?.user?.name, email: invoice.value.member?.user?.email },
      theme: { color: '#1D9E75' },
    }
    const rzp = new window.Razorpay(options)
    rzp.open()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Payment failed.')
  } finally {
    payLoading.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl">
    <div class="page-header flex items-center gap-3">
      <button @click="router.back()" class="btn-ghost p-2"><ArrowLeft class="w-5 h-5" /></button>
      <h1 class="page-title">Invoice Details</h1>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else-if="invoice" class="space-y-4">
      <div class="card">
        <div class="flex items-start justify-between mb-6">
          <div>
            <h2 class="text-xl font-bold text-gray-900">{{ invoice.invoice_number }}</h2>
            <p class="text-sm text-gray-500 mt-1">{{ fmtDate(invoice.created_at) }}</p>
          </div>
          <StatusBadge :status="invoice.status" />
        </div>
        <div class="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h4 class="text-xs font-semibold text-gray-400 uppercase mb-2">Bill To</h4>
            <p class="font-semibold">{{ invoice.member?.user?.name }}</p>
            <p class="text-sm text-gray-500">{{ invoice.member?.user?.phone }}</p>
            <p class="text-sm text-gray-500">{{ invoice.member?.member_code }}</p>
          </div>
          <div>
            <h4 class="text-xs font-semibold text-gray-400 uppercase mb-2">Plan</h4>
            <p class="font-semibold">{{ invoice.membership?.plan?.name || '—' }}</p>
            <p class="text-sm text-gray-500" v-if="invoice.membership">{{ fmtDate(invoice.membership.start_date) }} – {{ fmtDate(invoice.membership.end_date) }}</p>
            <p class="text-sm text-gray-500 mt-1" v-if="invoice.payment_method">Paid via {{ invoice.payment_method?.replace('_', ' ') }}</p>
          </div>
        </div>
        <div class="border-t border-gray-100 pt-4 space-y-2">
          <div class="flex justify-between text-sm"><span class="text-gray-500">Amount</span><span>{{ fmtCurrency(invoice.amount) }}</span></div>
          <div class="flex justify-between text-sm" v-if="invoice.discount > 0"><span class="text-gray-500">Discount</span><span class="text-primary-600">- {{ fmtCurrency(invoice.discount) }}</span></div>
          <div class="flex justify-between font-bold text-lg border-t pt-2 mt-2"><span>Total</span><span>{{ fmtCurrency(invoice.total) }}</span></div>
        </div>
      </div>
      <div class="flex gap-3">
        <button @click="handleDownload" class="btn-secondary flex-1"><Download class="w-4 h-4" /> Download PDF</button>
        <button v-if="invoice.status === 'pending'" @click="handleRazorpay" class="btn-primary flex-1" :disabled="payLoading">
          <CreditCard class="w-4 h-4" /> {{ payLoading ? 'Processing...' : 'Pay Online' }}
        </button>
      </div>
    </div>
  </div>
</template>
