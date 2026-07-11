<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { createMember } from '@/api/members'
import { useToast } from '@/composables/useToast'
import { ArrowLeft, Loader2, UserPlus } from 'lucide-vue-next'

const router = useRouter()
const toast = useToast()
const loading = ref(false)
const errors = ref({})

const form = reactive({
  name: '', email: '', phone: '', password: '', password_confirmation: '',
  date_of_birth: '', gender: '', blood_group: '', address: '',
  id_proof_type: '', id_proof_number: '',
  emergency_contact_name: '', emergency_contact_phone: '',
  joined_at: new Date().toISOString().slice(0, 10),
})

function validate() {
  const e = {}
  if (!form.name) e.name = 'Name is required.'
  if (!form.email) e.email = 'Email is required.'
  if (!form.phone) e.phone = 'Phone is required.'
  if (!form.password || form.password.length < 8) e.password = 'Password must be at least 8 characters.'
  if (!form.joined_at) e.joined_at = 'Join date is required.'
  errors.value = e
  return !Object.keys(e).length
}

async function submit() {
  if (!validate()) return
  loading.value = true
  try {
    const res = await createMember(form)
    toast.success('Member created successfully!')
    router.push(`/members/${res.data.data.id}`)
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) errors.value = data.errors
    else toast.error(data?.message || 'Failed to create member.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="max-w-3xl">
    <div class="page-header flex items-center gap-3">
      <button @click="router.back()" class="btn-ghost p-2"><ArrowLeft class="w-5 h-5" /></button>
      <div>
        <h1 class="page-title">Add New Member</h1>
        <p class="page-subtitle">Fill in the details to register a new member.</p>
      </div>
    </div>

    <form @submit.prevent="submit" class="space-y-4">
      <!-- Account Info -->
      <div class="card">
        <h3 class="font-semibold text-gray-900 mb-4 flex items-center gap-2"><UserPlus class="w-4 h-4" /> Account Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-group">
            <label class="label">Full Name *</label>
            <input v-model="form.name" type="text" class="input" :class="{ 'border-danger-500': errors.name }" placeholder="Arjun Sharma" />
            <p v-if="errors.name" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.name) ? errors.name[0] : errors.name }}</p>
          </div>
          <div class="form-group">
            <label class="label">Email Address *</label>
            <input v-model="form.email" type="email" class="input" :class="{ 'border-danger-500': errors.email }" placeholder="arjun@email.com" />
            <p v-if="errors.email" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.email) ? errors.email[0] : errors.email }}</p>
          </div>
          <div class="form-group">
            <label class="label">Phone *</label>
            <input v-model="form.phone" type="tel" class="input" :class="{ 'border-danger-500': errors.phone }" placeholder="9800000001" />
            <p v-if="errors.phone" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.phone) ? errors.phone[0] : errors.phone }}</p>
          </div>
          <div class="form-group">
            <label class="label">Joined Date *</label>
            <input v-model="form.joined_at" type="date" class="input" />
          </div>
          <div class="form-group">
            <label class="label">Password *</label>
            <input v-model="form.password" type="password" class="input" :class="{ 'border-danger-500': errors.password }" placeholder="Min 8 characters" />
            <p v-if="errors.password" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.password) ? errors.password[0] : errors.password }}</p>
          </div>
        </div>
      </div>

      <!-- Personal Info -->
      <div class="card">
        <h3 class="font-semibold text-gray-900 mb-4">Personal Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-group">
            <label class="label">Date of Birth</label>
            <input v-model="form.date_of_birth" type="date" class="input" />
          </div>
          <div class="form-group">
            <label class="label">Gender</label>
            <select v-model="form.gender" class="input">
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="label">Blood Group</label>
            <select v-model="form.blood_group" class="input">
              <option value="">Select blood group</option>
              <option v-for="bg in ['A+','A-','B+','B-','O+','O-','AB+','AB-']" :key="bg" :value="bg">{{ bg }}</option>
            </select>
          </div>
          <div class="form-group md:col-span-2">
            <label class="label">Address</label>
            <textarea v-model="form.address" class="input h-20 resize-none" placeholder="Full address..."></textarea>
          </div>
        </div>
      </div>

      <!-- ID Proof -->
      <div class="card">
        <h3 class="font-semibold text-gray-900 mb-4">ID Proof & Emergency Contact</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-group">
            <label class="label">ID Proof Type</label>
            <select v-model="form.id_proof_type" class="input">
              <option value="">Select type</option>
              <option value="aadhaar">Aadhaar Card</option>
              <option value="pan">PAN Card</option>
              <option value="passport">Passport</option>
              <option value="driving_license">Driving License</option>
            </select>
          </div>
          <div class="form-group">
            <label class="label">ID Proof Number</label>
            <input v-model="form.id_proof_number" type="text" class="input" placeholder="XXXX-XXXX-XXXX" />
          </div>
          <div class="form-group">
            <label class="label">Emergency Contact Name</label>
            <input v-model="form.emergency_contact_name" type="text" class="input" placeholder="Contact name" />
          </div>
          <div class="form-group">
            <label class="label">Emergency Contact Phone</label>
            <input v-model="form.emergency_contact_phone" type="tel" class="input" placeholder="Phone number" />
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end gap-3">
        <button type="button" @click="router.back()" class="btn-secondary">Cancel</button>
        <button type="submit" class="btn-primary" :disabled="loading">
          <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
          {{ loading ? 'Creating...' : 'Create Member' }}
        </button>
      </div>
    </form>
  </div>
</template>
