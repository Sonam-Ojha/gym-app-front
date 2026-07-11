<script setup>
import { X } from 'lucide-vue-next'
const props = defineProps({
  open: Boolean,
  title: String,
  size: { type: String, default: 'md' },
})
const emit = defineEmits(['close'])
const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="emit('close')" />
        <div :class="['relative bg-white rounded-2xl shadow-2xl w-full', sizes[size]]">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 class="text-lg font-semibold text-gray-900">{{ title }}</h3>
            <button @click="emit('close')" class="btn-ghost p-1 rounded-lg">
              <X class="w-5 h-5" />
            </button>
          </div>
          <div class="p-6">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
