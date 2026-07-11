<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getTrainer, getTrainerMembers } from '@/api/trainers'
import { useToast } from '@/composables/useToast'
import { ArrowLeft } from 'lucide-vue-next'
import Spinner from '@/components/ui/Spinner.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const loading = ref(true)
const trainer = ref(null)
const members = ref([])

onMounted(async () => {
  try {
    const [tRes, mRes] = await Promise.all([getTrainer(route.params.id), getTrainerMembers(route.params.id)])
    trainer.value = tRes.data.data
    members.value = mRes.data.data
  } catch { toast.error('Failed to load trainer.') }
  finally { loading.value = false }
})
</script>

<template>
  <div>
    <div class="page-header flex items-center gap-3">
      <button @click="router.back()" class="btn-ghost p-2"><ArrowLeft class="w-5 h-5" /></button>
      <h1 class="page-title">Trainer Profile</h1>
    </div>
    <div v-if="loading" class="flex justify-center h-48 items-center"><Spinner /></div>
    <div v-else-if="trainer" class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="card col-span-1 text-center">
        <div class="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-2xl mx-auto mb-3">{{ trainer.user?.name?.[0] }}</div>
        <h2 class="font-bold text-gray-900 text-xl">{{ trainer.user?.name }}</h2>
        <p class="text-gray-500 text-sm">{{ trainer.user?.email }}</p>
        <p class="text-gray-500 text-sm">{{ trainer.user?.phone }}</p>
        <div class="flex flex-wrap gap-1 justify-center mt-3">
          <span v-for="s in trainer.specialization" :key="s" class="badge badge-blue">{{ s }}</span>
        </div>
        <div class="mt-4 text-sm space-y-2">
          <div class="flex justify-between"><span class="text-gray-500">Experience</span><span>{{ trainer.experience_years }} years</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Shift</span><span>{{ trainer.shift_start }} – {{ trainer.shift_end }}</span></div>
        </div>
        <p v-if="trainer.bio" class="text-sm text-gray-500 mt-4 text-left">{{ trainer.bio }}</p>
      </div>
      <div class="col-span-2 card p-0 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100 font-semibold">Assigned Members ({{ members.length }})</div>
        <div v-if="members.length" class="divide-y divide-gray-100">
          <div v-for="m in members" :key="m.id" class="px-6 py-3 flex items-center justify-between">
            <div>
              <p class="font-medium text-sm">{{ m.member?.user?.name }}</p>
              <p class="text-xs text-gray-500">{{ m.member?.member_code }}</p>
            </div>
            <span class="badge badge-green">{{ m.plan?.name }}</span>
          </div>
        </div>
        <p v-else class="px-6 py-8 text-gray-400 text-sm text-center">No members assigned.</p>
      </div>
    </div>
  </div>
</template>
