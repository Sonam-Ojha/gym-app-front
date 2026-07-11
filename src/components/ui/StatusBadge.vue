<script setup>
defineProps({ status: String })

const map = {
  active: 'badge-green',
  paid: 'badge-green',
  sent: 'badge-green',
  expired: 'badge-red',
  cancelled: 'badge-red',
  failed: 'badge-red',
  frozen: 'badge-blue',
  pending: 'badge-yellow',
  partial: 'badge-yellow',
}
</script>

<template>
  <span :class="['badge', map[status] || 'badge-gray']">
    {{ status?.replace('_', ' ') }}
  </span>
</template>
