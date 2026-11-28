<template>
  <div class="min-h-screen bg-white dark:bg-gray-900">
    <!-- Header -->
    <div class="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 class="text-3xl font-bold text-white">My Negotiations</h1>
        <p class="text-white/80 mt-2">Manage your price negotiations and deals</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
      <div class="border-b border-gray-200 dark:border-gray-700">
        <nav class="flex space-x-8">
          <button
            @click="activeTab = 'active'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'active'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            ]"
          >
            Active ({{ negotiationStore.activeNegotiations.length }})
          </button>
          <button
            @click="activeTab = 'awaiting'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'awaiting'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            ]"
          >
            Awaiting Response ({{ negotiationStore.awaitingResponse.length }})
          </button>
          <button
            @click="activeTab = 'agreed'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'agreed'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            ]"
          >
            Agreed Deals ({{ negotiationStore.agreedDeals.length }})
          </button>
          <button
            @click="activeTab = 'expired'"
            :class="[
              'py-4 px-1 border-b-2 font-medium text-sm',
              activeTab === 'expired'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            ]"
          >
            Expired ({{ negotiationStore.expiredNegotiations.length }})
          </button>
        </nav>
      </div>
    </div>

    <!-- Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="negotiationStore.loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredNegotiations.length === 0" class="text-center py-12">
        <Icon name="heroicons:chat-bubble-left-right" class="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">No negotiations found</h3>
        <p class="text-gray-500 dark:text-gray-400 mt-2">
          {{ getEmptyMessage() }}
        </p>
        <NuxtLink
          v-if="activeTab === 'active'"
          to="/category/audio-gadgets"
          class="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Browse Products
        </NuxtLink>
      </div>

      <!-- Negotiations List -->
      <div v-else class="space-y-4">
        <div
          v-for="negotiation in filteredNegotiations"
          :key="negotiation.id"
          class="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          <div class="p-6">
            <div class="flex items-start justify-between">
              <!-- Product Info -->
              <div class="flex items-start space-x-4 flex-1">
                <img
                  :src="negotiation.product?.image || 'https://via.placeholder.com/100'"
                  :alt="negotiation.product?.name"
                  class="w-20 h-20 object-cover rounded-lg"
                />
                <div class="flex-1">
                  <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    {{ negotiation.product?.name || 'Product' }}
                  </h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Quantity: {{ negotiation.quantity }}
                  </p>
                  <div class="flex items-center space-x-4 mt-2">
                    <div>
                      <span class="text-xs text-gray-500 dark:text-gray-400">Listed Price</span>
                      <p class="text-sm font-medium text-gray-900 dark:text-white">
                        {{ negotiationStore.formatCurrency(negotiation.originalPrice) }}
                      </p>
                    </div>
                    <div v-if="negotiation.currentOffer">
                      <span class="text-xs text-gray-500 dark:text-gray-400">Current Offer</span>
                      <p class="text-sm font-medium text-blue-600 dark:text-blue-400">
                        {{ negotiationStore.formatCurrency(negotiation.currentOffer) }}
                      </p>
                    </div>
                    <div v-if="negotiation.agreedPrice">
                      <span class="text-xs text-gray-500 dark:text-gray-400">Agreed Price</span>
                      <p class="text-sm font-medium text-green-600 dark:text-green-400">
                        {{ negotiationStore.formatCurrency(negotiation.agreedPrice) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Status & Actions -->
              <div class="flex flex-col items-end space-y-3">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-xs font-medium',
                    negotiationStore.getStatusColor(negotiation.status)
                  ]"
                >
                  {{ negotiationStore.getStatusLabel(negotiation.status) }}
                </span>

                <div class="flex space-x-2">
                  <NuxtLink
                    :to="`/negotiations/${negotiation.id}`"
                    class="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Icon name="heroicons:eye" class="w-4 h-4 mr-1" />
                    View
                  </NuxtLink>

                  <button
                    v-if="['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED'].includes(negotiation.status)"
                    @click="handleCancel(negotiation.id)"
                    class="inline-flex items-center px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    <Icon name="heroicons:x-mark" class="w-4 h-4 mr-1" />
                    Cancel
                  </button>

                  <NuxtLink
                    v-if="negotiation.status === 'AGREED' || negotiation.status === 'PAYMENT_PENDING'"
                    :to="`/deals/${negotiation.deal?.id}/checkout`"
                    class="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Icon name="heroicons:shopping-cart" class="w-4 h-4 mr-1" />
                    Checkout
                  </NuxtLink>
                </div>

                <!-- Expiry Timer -->
                <div v-if="negotiation.expiresAt && ['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED', 'AGREED', 'PAYMENT_PENDING'].includes(negotiation.status)" class="text-xs text-gray-500 dark:text-gray-400">
                  <Icon name="heroicons:clock" class="w-3 h-3 inline mr-1" />
                  Expires: {{ formatExpiry(negotiation.expiresAt) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useNegotiationStore } from '~/stores/negotiations'

const negotiationStore = useNegotiationStore()
const activeTab = ref('active')

const filteredNegotiations = computed(() => {
  switch (activeTab.value) {
    case 'active':
      return negotiationStore.activeNegotiations
    case 'awaiting':
      return negotiationStore.awaitingResponse
    case 'agreed':
      return negotiationStore.agreedDeals
    case 'expired':
      return negotiationStore.expiredNegotiations
    default:
      return negotiationStore.negotiations
  }
})

const getEmptyMessage = () => {
  switch (activeTab.value) {
    case 'active':
      return 'You have no active negotiations. Start negotiating on eligible products!'
    case 'awaiting':
      return 'No negotiations awaiting your response.'
    case 'agreed':
      return 'No agreed deals yet. Complete your first negotiation!'
    case 'expired':
      return 'No expired negotiations.'
    default:
      return 'No negotiations found.'
  }
}

const formatExpiry = (dateString) => {
  const expiry = new Date(dateString)
  const now = new Date()
  const diff = expiry - now

  if (diff <= 0) return 'Expired'

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 24) {
    const days = Math.floor(hours / 24)
    return `${days}d ${hours % 24}h`
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m`
}

const handleCancel = async (id) => {
  if (confirm('Are you sure you want to cancel this negotiation?')) {
    try {
      await negotiationStore.cancelNegotiation(id)
      alert('Negotiation cancelled successfully')
    } catch (error) {
      alert('Failed to cancel negotiation: ' + error.message)
    }
  }
}

onMounted(() => {
  negotiationStore.fetchNegotiations()
})

// Watch tab changes to refetch data
watch(activeTab, () => {
  // In a real app, you might want to refetch with status filter
  negotiationStore.fetchNegotiations()
})
</script>
