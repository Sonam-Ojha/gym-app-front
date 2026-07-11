<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getInvoices, updateInvoice, downloadReceipt } from '@/api/invoices'
import { useToast } from '@/composables/useToast'
import { Eye, Download, IndianRupee, Filter, RefreshCw } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Modal from '@/components/ui/Modal.vue'

const router = useRouter()
const toast = useToast()
const loading = ref(false)
const invoices = ref([])
const meta = ref({ total: 0, per_page: 20, current_page: 1 })
const filters = reactive({ status: '', page: 1 })
const showPayModal = ref(false)
const payingInvoice = ref(null)
const payForm = ref({ payment_method: 'cash', status: 'paid' })

function fmtCurrency(n) { return '₹' + Number(n || 0).toLocaleString('en-IN') }
function fmtDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }

async function load() {
  loading.value = true
  try {
    const res = await getInvoices(filters)
    invoices.value = res.data.data
    meta.value = res.data.meta
  } catch { toast.error('Failed to load invoices.') }
  finally { loading.value = false }
}

async function handleDownloadReceipt(id, invoiceNo) {
  try {
    const res = await downloadReceipt(id)
    const url = URL.createObjectURL(new Blob([res.data]))
    const a = document.createElement('a')
    a.href = url; a.download = `receipt-${invoiceNo}.pdf`; a.click()
    URL.revokeObjectURL(url)
  } catch { toast.error('Failed to download receipt.') }
}

function openPayModal(invoice) {
  payingInvoice.value = invoice
  payForm.value = { payment_method: 'cash', status: 'paid' }
  showPayModal.value = true
}

async function handleMarkPaid() {
  try {
    await updateInvoice(payingInvoice.value.id, payForm.value)
    toast.success('Invoice marked as paid.')
    showPayModal.value = false
    load()
  } catch (err) { toast.error(err.response?.data?.message || 'Failed.') }
}

function onPage(p) { filters.page = p; load() }
onMounted(load)
</script>

<template>
  <div>
    <div class="page-header flex items-center justify-between">
      <div><h1 class="page-title">Billing & Invoices</h1><p class="page-subtitle">{{ meta.total }} invoices total</p></div>
      <button @click="load" class="btn-secondary btn-sm"><RefreshCw class="w-4 h-4" /></button>
    </div>

    <div class="card mb-4 flex gap-3">
      <select v-model="filters.status" @change="load" class="input w-auto min-w-36">
        <option value="">All Status</option>
        <option value="paid">Paid</option>
        <option value="pending">Pending</option>
        <option value="partial">Partial</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>

    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
      <div v-else>
        <div class="table-container">
          <table class="table">
            <thead><tr><th>Invoice #</th><th>Member</th><th>Amount</th><th>Status</th><th>Method</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              <tr v-for="inv in invoices" :key="inv.id">
                <td class="font-mono text-xs">{{ inv.invoice_number }}</td>
                <td>{{ inv.member?.user?.name || '—' }}</td>
                <td class="font-semibold">{{ fmtCurrency(inv.total) }}</td>
                <td><StatusBadge :status="inv.status" /></td>
                <td class="capitalize">{{ inv.payment_method?.replace('_', ' ') || '—' }}</td>
                <td>{{ fmtDate(inv.created_at) }}</td>
                <td>
                  <div class="flex gap-1">
                    <button @click="router.push(`/billing/${inv.id}`)" class="btn-ghost btn-sm"><Eye class="w-3.5 h-3.5" /></button>
                    <button @click="handleDownloadReceipt(inv.id, inv.invoice_number)" class="btn-ghost btn-sm"><Download class="w-3.5 h-3.5" /></button>
                    <button v-if="inv.status === 'pending'" @click="openPayModal(inv)" class="btn-primary btn-sm">Mark Paid</button>
                  </div>
                </td>
              </tr>
              <tr v-if="!invoices.length"><td colspan="7" class="text-center text-gray-400 py-8">No invoices.</td></tr>
            </tbody>
          </table>
        </div>
        <Pagination :meta="meta" @page="onPage" />
      </div>
    </div>

    <Modal :open="showPayModal" title="Record Payment" @close="showPayModal = false">
      <div class="space-y-4">
        <p class="text-sm text-gray-600">Invoice: <strong>{{ payingInvoice?.invoice_number }}</strong> — Amount: <strong>{{ fmtCurrency(payingInvoice?.total) }}</strong></p>
        <div class="form-group">
          <label class="label">Payment Method</label>
          <select v-model="payForm.payment_method" class="input">
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="online">Online</option>
          </select>
        </div>
        <div class="flex gap-3 justify-end">
          <button @click="showPayModal = false" class="btn-secondary">Cancel</button>
          <button @click="handleMarkPaid" class="btn-primary">Mark as Paid</button>
        </div>
      </div>
    </Modal>
  </div>
</template>
