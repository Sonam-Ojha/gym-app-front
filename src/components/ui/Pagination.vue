<script setup>
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  meta: { type: Object, required: true },
})
const emit = defineEmits(['page'])

const totalPages = computed(() => Math.ceil(props.meta.total / props.meta.per_page))
const from = computed(() => (props.meta.current_page - 1) * props.meta.per_page + 1)
const to = computed(() => Math.min(props.meta.current_page * props.meta.per_page, props.meta.total))
</script>

<template>
  <div v-if="meta.total > 0" class="flex items-center justify-between px-4 py-3 border-t border-gray-100">
    <p class="text-sm text-gray-500">
      Showing <span class="font-medium">{{ from }}</span> to <span class="font-medium">{{ to }}</span> of <span class="font-medium">{{ meta.total }}</span> results
    </p>
    <div class="flex items-center gap-1">
      <button @click="emit('page', meta.current_page - 1)" :disabled="meta.current_page === 1"
        class="btn-secondary btn-sm disabled:opacity-40">
        <ChevronLeft class="w-4 h-4" />
      </button>
      <span class="px-3 py-1.5 text-sm text-gray-600">{{ meta.current_page }} / {{ totalPages }}</span>
      <button @click="emit('page', meta.current_page + 1)" :disabled="meta.current_page >= totalPages"
        class="btn-secondary btn-sm disabled:opacity-40">
        <ChevronRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
