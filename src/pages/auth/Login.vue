<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { Dumbbell, Eye, EyeOff, Loader2 } from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()
const toast = useToast()

const form = reactive({ email: '', password: '' })
const errors = reactive({})
const loading = ref(false)
const showPass = ref(false)

async function handleLogin() {
  Object.keys(errors).forEach(k => delete errors[k])

  if (!form.email) { errors.email = 'Email is required.'; return }
  if (!form.password) { errors.password = 'Password is required.'; return }

  loading.value = true
  try {
    await auth.login(form)
    toast.success('Welcome back!')
    router.push('/dashboard')
  } catch (err) {
    const data = err.response?.data
    if (data?.errors) {
      Object.assign(errors, data.errors)
    } else {
      toast.error(data?.message || 'Login failed. Please try again.')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Left panel -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-primary-800 p-12 flex-col justify-between">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
          <Dumbbell class="w-6 h-6 text-white" />
        </div>
        <span class="text-white font-bold text-xl">FitZone Gym</span>
      </div>
      <div>
        <h2 class="text-4xl font-bold text-white mb-4">Manage your gym, smarter.</h2>
        <p class="text-primary-100 text-lg">Track members, attendance, billing, and performance — all in one place.</p>
        <div class="mt-8 grid grid-cols-2 gap-4">
          <div class="bg-white/10 rounded-xl p-4">
            <div class="text-2xl font-bold text-white">500+</div>
            <div class="text-primary-200 text-sm mt-1">Members Managed</div>
          </div>
          <div class="bg-white/10 rounded-xl p-4">
            <div class="text-2xl font-bold text-white">99.9%</div>
            <div class="text-primary-200 text-sm mt-1">Uptime</div>
          </div>
        </div>
      </div>
      <p class="text-primary-200 text-sm">© 2026 FitZone Gym Management System</p>
    </div>

    <!-- Right panel -->
    <div class="flex-1 flex items-center justify-center p-8 bg-gray-50">
      <div class="w-full max-w-md">
        <!-- Mobile logo -->
        <div class="flex items-center gap-3 mb-8 lg:hidden">
          <div class="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
            <Dumbbell class="w-6 h-6 text-white" />
          </div>
          <span class="font-bold text-xl text-gray-900">FitZone Gym</span>
        </div>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h1 class="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
          <p class="text-gray-500 text-sm mb-8">Sign in to your account to continue.</p>

          <form @submit.prevent="handleLogin" class="space-y-5">
            <div class="form-group">
              <label class="label" for="email">Email Address</label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                class="input"
                :class="{ 'border-danger-500 focus:ring-danger-500': errors.email }"
                placeholder="admin@gym.com"
                autocomplete="email"
              />
              <p v-if="errors.email" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.email) ? errors.email[0] : errors.email }}</p>
            </div>

            <div class="form-group">
              <label class="label" for="password">Password</label>
              <div class="relative">
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPass ? 'text' : 'password'"
                  class="input pr-10"
                  :class="{ 'border-danger-500 focus:ring-danger-500': errors.password }"
                  placeholder="••••••••"
                  autocomplete="current-password"
                />
                <button type="button" @click="showPass = !showPass"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <EyeOff v-if="showPass" class="w-4 h-4" />
                  <Eye v-else class="w-4 h-4" />
                </button>
              </div>
              <p v-if="errors.password" class="text-xs text-danger-600 mt-1">{{ Array.isArray(errors.password) ? errors.password[0] : errors.password }}</p>
            </div>

            <button type="submit" class="btn-primary w-full justify-center py-2.5" :disabled="loading">
              <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <div class="mt-6 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
            <strong>Demo:</strong> admin@gym.com / password
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
