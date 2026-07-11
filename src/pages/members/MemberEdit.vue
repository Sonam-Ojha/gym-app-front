<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMember, updateMember } from '@/api/members'
import { useToast } from '@/composables/useToast'
import { ArrowLeft, Loader2 } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const loading = ref(true)
const saving = ref(false)
const errors = ref({})
const form = reactive({ name: '', phone: '', date_of_birth: '', gender: '', blood_group: '', address: '', emergency_contact_name: '', emergency_contact_phone: '' })

onMounted(async () => {
  try {
    const res = await getMember(route.params.id)
    const m = res.data.data
    form.name = m.user?.name || ''
    form.phone = m.user?.phone || ''
    form.date_of_birth = m.date_of_birth || ''
    form.gender = m.gender || ''
    form.blood_group = m.blood_group || ''
    form.address = m.address || ''
    form.emergency_contact_name = m.emergency_contact_name || ''
    form.emergency_contact_phone = m.emergency_contact_phone || ''
  } catch { toast.error('Failed to load member.') }
  finally { loading.value = false }
})

async function submit() {
  saving.value = true
  try {
    await updateMember(route.params.id, form)
    toast.success('Member updated.')
    router.push(`/members/${route.params.id}`)
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) errors.value = data.errors
    else toast.error(data?.message || 'Failed to update.')
  } finally { saving.value = false }
}
</script>

<template>
  <div class="max-w-2xl">
    <div class="page-header flex items-center gap-3">
      <button @click="router.back()" class="btn-ghost p-2"><ArrowLeft class="w-5 h-5" /></button>
      <h1 class="page-title">Edit Member</h1>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <form v-else @submit.prevent="submit" class="card space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div class="form-group">
          <label class="label">Full Name</label>
          <input v-model="form.name" type="text" class="input" />
        </div>
        <div class="form-group">
          <label class="label">Phone</label>
          <input v-model="form.phone" type="tel" class="input" />
        </div>
        <div class="form-group">
          <label class="label">Date of Birth</label>
          <input v-model="form.date_of_birth" type="date" class="input" />
        </div>
        <div class="form-group">
          <label class="label">Gender</label>
          <select v-model="form.gender" class="input">
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div class="form-group">
          <label class="label">Blood Group</label>
          <select v-model="form.blood_group" class="input">
            <option value="">Select</option>
            <option v-for="bg in ['A+','A-','B+','B-','O+','O-','AB+','AB-']" :key="bg" :value="bg">{{ bg }}</option>
          </select>
        </div>
        <div class="form-group col-span-2">
          <label class="label">Address</label>
          <textarea v-model="form.address" class="input h-20 resize-none"></textarea>
        </div>
        <div class="form-group">
          <label class="label">Emergency Contact Name</label>
          <input v-model="form.emergency_contact_name" type="text" class="input" />
        </div>
        <div class="form-group">
          <label class="label">Emergency Phone</label>
          <input v-model="form.emergency_contact_phone" type="tel" class="input" />
        </div>
      </div>
      <div class="flex justify-end gap-3 pt-2">
        <button type="button" @click="router.back()" class="btn-secondary">Cancel</button>
        <button type="submit" class="btn-primary" :disabled="saving">
          <Loader2 v-if="saving" class="w-4 h-4 animate-spin" /> {{ saving ? 'Saving...' : 'Save Changes' }}
        </button>
      </div>
    </form>
  </div>
</template>
