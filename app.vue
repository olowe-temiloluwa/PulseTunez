<template>
  <NuxtLayout>
    <NuxtPage />
    <AlertModal
      :is-open="alertState.isOpen"
      :type="alertState.type"
      :title="alertState.title"
      :message="alertState.message"
      :button-text="alertState.buttonText"
      @close="closeAlert"
    />
  </NuxtLayout>
</template>

<script setup>
import { useAlert } from '~/composables/useAlert'

const { alertState, closeAlert } = useAlert()
</script>
