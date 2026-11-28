<template>
  <div class="min-h-screen bg-white dark:bg-gray-900">
    <!-- Header -->
    <div class="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 py-6">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between">
          <div>
            <NuxtLink to="/negotiations" class="text-white/80 hover:text-white flex items-center mb-2">
              <Icon name="heroicons:arrow-left" class="w-5 h-5 mr-1" />
              Back to Negotiations
            </NuxtLink>
            <h1 class="text-2xl font-bold text-white">Deal Room</h1>
          </div>
          <span
            v-if="negotiation"
            :class="[
              'px-4 py-2 rounded-full text-sm font-medium',
              negotiationStore.getStatusColor(negotiation.status)
            ]"
          >
            {{ negotiationStore.getStatusLabel(negotiation.status) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="negotiationStore.loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Deal Room Content -->
      <div v-else-if="negotiation" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column: Product & Offer Info -->
        <div class="lg:col-span-1 space-y-6">
          <!-- Product Summary -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <img
              :src="negotiation.product?.image || 'https://via.placeholder.com/300'"
              :alt="negotiation.product?.name"
              class="w-full h-48 object-cover rounded-lg mb-4"
            />
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
              {{ negotiation.product?.name || 'Product' }}
            </h3>
            <div class="mt-4 space-y-2">
              <div class="flex justify-between">
                <span class="text-sm text-gray-500 dark:text-gray-400">Listed Price</span>
                <span class="text-sm font-medium text-gray-900 dark:text-white">
                  {{ negotiationStore.formatCurrency(negotiation.originalPrice) }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-sm text-gray-500 dark:text-gray-400">Quantity</span>
                <span class="text-sm font-medium text-gray-900 dark:text-white">
                  {{ negotiation.quantity }}
                </span>
              </div>
              <div v-if="negotiation.currentOffer" class="flex justify-between">
                <span class="text-sm text-gray-500 dark:text-gray-400">Current Offer</span>
                <span class="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {{ negotiationStore.formatCurrency(negotiation.currentOffer) }}
                </span>
              </div>
              <div v-if="negotiation.agreedPrice" class="flex justify-between">
                <span class="text-sm text-gray-500 dark:text-gray-400">Agreed Price</span>
                <span class="text-sm font-medium text-green-600 dark:text-green-400">
                  {{ negotiationStore.formatCurrency(negotiation.agreedPrice) }}
                </span>
              </div>
              <div v-if="negotiation.agreedPrice && negotiation.originalPrice" class="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                <span class="text-sm text-gray-500 dark:text-gray-400">You Save</span>
                <span class="text-sm font-medium text-green-600 dark:text-green-400">
                  {{ negotiationStore.formatCurrency(negotiation.originalPrice - negotiation.agreedPrice) }}
                </span>
              </div>
            </div>

            <!-- Expiry Timer -->
            <div v-if="negotiation.expiresAt && ['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED', 'AGREED', 'PAYMENT_PENDING'].includes(negotiation.status)" class="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div class="flex items-center text-yellow-800 dark:text-yellow-200">
                <Icon name="heroicons:clock" class="w-5 h-5 mr-2" />
                <div>
                  <p class="text-xs font-medium">Expires in</p>
                  <p class="text-sm font-bold">{{ formatExpiry(negotiation.expiresAt) }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Offer Actions -->
          <div v-if="canSubmitOffer" class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h4 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Make an Offer</h4>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Your Offer (₦)
                </label>
                <input
                  v-model.number="offerAmount"
                  type="number"
                  :min="minOffer"
                  :max="negotiation.originalPrice"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your offer"
                />
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Min: {{ negotiationStore.formatCurrency(minOffer) }}
                </p>
              </div>
              <button
                @click="handleSubmitOffer"
                :disabled="!offerAmount || offerAmount < minOffer || offerAmount > negotiation.originalPrice || negotiationStore.loading"
                class="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {{ negotiationStore.loading ? 'Submitting...' : 'Submit Offer' }}
              </button>
            </div>
          </div>

          <!-- Pending Offer Actions -->
          <div v-if="pendingOffer && canRespondToOffer" class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h4 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Respond to Offer</h4>
            <div class="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-4">
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">
                {{ pendingOffer.offerType === 'CUSTOMER_OFFER' ? 'Customer' : 'Vendor' }} offers:
              </p>
              <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {{ negotiationStore.formatCurrency(pendingOffer.amount) }}
              </p>
            </div>
            <div class="space-y-2">
              <button
                @click="handleAcceptOffer(pendingOffer.id)"
                :disabled="negotiationStore.loading"
                class="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {{ negotiationStore.loading ? 'Processing...' : 'Accept Offer' }}
              </button>
              <button
                @click="handleRejectOffer(pendingOffer.id)"
                :disabled="negotiationStore.loading"
                class="w-full py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {{ negotiationStore.loading ? 'Processing...' : 'Reject Offer' }}
              </button>
              <button
                @click="showCounterOffer = true"
                class="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors"
              >
                Counter-Offer
              </button>
            </div>

            <!-- Counter Offer Input -->
            <div v-if="showCounterOffer" class="mt-4 space-y-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Counter-Offer (₦)
                </label>
                <input
                  v-model.number="counterOfferAmount"
                  type="number"
                  :min="minOffer"
                  :max="negotiation.originalPrice"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter counter-offer"
                />
              </div>
              <div class="flex space-x-2">
                <button
                  @click="handleSubmitCounterOffer"
                  :disabled="!counterOfferAmount || counterOfferAmount < minOffer || counterOfferAmount > negotiation.originalPrice || negotiationStore.loading"
                  class="flex-1 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Submit
                </button>
                <button
                  @click="showCounterOffer = false"
                  class="flex-1 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>

          <!-- Checkout Button -->
          <div v-if="negotiation.status === 'AGREED' || negotiation.status === 'PAYMENT_PENDING'" class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <div class="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-4">
              <div class="flex items-center">
                <Icon name="heroicons:check-circle" class="w-8 h-8 text-green-600 dark:text-green-400 mr-3" />
                <div>
                  <p class="text-sm font-medium text-green-800 dark:text-green-200">Deal Agreed!</p>
                  <p class="text-xs text-green-600 dark:text-green-300">
                    Complete payment to secure this price
                  </p>
                </div>
              </div>
            </div>
            <NuxtLink
              :to="`/deals/${negotiation.deal?.id}/checkout`"
              class="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
            >
              <Icon name="heroicons:shopping-cart" class="w-5 h-5 mr-2" />
              Proceed to Checkout
            </NuxtLink>
          </div>
        </div>

        <!-- Right Column: Chat & History -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Chat Interface -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div class="p-4 border-b border-gray-200 dark:border-gray-700">
              <h4 class="text-lg font-semibold text-gray-900 dark:text-white">Chat</h4>
            </div>
            
            <!-- Messages -->
            <div class="h-96 overflow-y-auto p-4 space-y-4" ref="messagesContainer">
              <div
                v-for="message in negotiationStore.currentMessages"
                :key="message.id"
                :class="[
                  'flex',
                  message.senderId === 'system' ? 'justify-center' : 
                  message.senderId === currentUserId ? 'justify-end' : 'justify-start'
                ]"
              >
                <!-- System Message -->
                <div v-if="message.messageType === 'SYSTEM'" class="bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-2">
                  <p class="text-sm text-gray-600 dark:text-gray-400">{{ message.message }}</p>
                </div>
                
                <!-- Offer Message -->
                <div v-else-if="message.messageType === 'OFFER'" class="bg-blue-100 dark:bg-blue-900/30 rounded-lg px-4 py-3 max-w-md">
                  <div class="flex items-center mb-1">
                    <Icon name="heroicons:tag" class="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
                    <span class="text-xs font-medium text-blue-600 dark:text-blue-400">
                      {{ message.offerType === 'CUSTOMER_OFFER' ? 'Offer' : 'Counter-Offer' }}
                    </span>
                  </div>
                  <p class="text-lg font-bold text-blue-800 dark:text-blue-200">
                    {{ negotiationStore.formatCurrency(message.amount) }}
                  </p>
                </div>
                
                <!-- Regular Message -->
                <div v-else class="max-w-md">
                  <div
                    :class="[
                      'rounded-lg px-4 py-2',
                      message.senderId === currentUserId
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                    ]"
                  >
                    <p class="text-sm">{{ message.message }}</p>
                  </div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {{ formatTime(message.createdAt) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Message Input -->
            <div v-if="canSendMessage" class="p-4 border-t border-gray-200 dark:border-gray-700">
              <div class="flex space-x-2">
                <input
                  v-model="newMessage"
                  type="text"
                  @keyup.enter="handleSendMessage"
                  placeholder="Type a message..."
                  class="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  @click="handleSendMessage"
                  :disabled="!newMessage.trim() || negotiationStore.loading"
                  class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <Icon name="heroicons:paper-airplane" class="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <!-- Offer History -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h4 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Offer History</h4>
            <div class="space-y-3">
              <div
                v-for="offer in negotiationStore.currentOffers"
                :key="offer.id"
                class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div class="flex items-center space-x-3">
                  <Icon
                    :name="offer.offerType === 'CUSTOMER_OFFER' ? 'heroicons:user' : 'heroicons:building-storefront'"
                    class="w-5 h-5 text-gray-500 dark:text-gray-400"
                  />
                  <div>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ negotiationStore.formatCurrency(offer.amount) }}
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                      {{ offer.offerType === 'CUSTOMER_OFFER' ? 'Customer' : 'Vendor' }}
                    </p>
                  </div>
                </div>
                <span
                  :class="[
                    'px-2 py-1 rounded text-xs font-medium',
                    getOfferStatusColor(offer.status)
                  ]"
                >
                  {{ offer.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div v-else class="text-center py-12">
        <Icon name="heroicons:exclamation-triangle" class="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">Negotiation not found</h3>
        <NuxtLink to="/negotiations" class="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Back to Negotiations
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useNegotiationStore } from '~/stores/negotiations'
import { useAuthStore } from '~/stores/auth'

const route = useRoute()
const negotiationStore = useNegotiationStore()
const authStore = useAuthStore()
const { showError, showSuccess, showWarning } = useAlert()

const negotiation = computed(() => negotiationStore.currentNegotiation)
const currentUserId = computed(() => authStore.user?.id)
const pendingOffer = computed(() => negotiationStore.pendingOffer)

const offerAmount = ref(null)
const counterOfferAmount = ref(null)
const newMessage = ref('')
const showCounterOffer = ref(false)
const messagesContainer = ref(null)

const minOffer = computed(() => {
  if (!negotiation.value) return 0
  // In a real app, this would come from negotiation rules
  return negotiation.value.originalPrice * 0.5 // Minimum 50% of original price
})

const canSubmitOffer = computed(() => {
  if (!negotiation.value) return false
  return ['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED'].includes(negotiation.value.status)
})

const canRespondToOffer = computed(() => {
  if (!negotiation.value || !pendingOffer.value) return false
  // Customer can respond to vendor counter-offers
  // Vendor can respond to customer offers
  return true
})

const canSendMessage = computed(() => {
  if (!negotiation.value) return false
  return !['REJECTED', 'EXPIRED', 'CANCELLED', 'PAYMENT_EXPIRED'].includes(negotiation.value.status)
})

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

const formatTime = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const getOfferStatusColor = (status) => {
  const colors = {
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'ACCEPTED': 'bg-green-100 text-green-800',
    'REJECTED': 'bg-red-100 text-red-800',
    'EXPIRED': 'bg-gray-100 text-gray-800',
    'WITHDRAWN': 'bg-gray-100 text-gray-800',
    'SUPERSEDED': 'bg-gray-100 text-gray-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

const handleSubmitOffer = async () => {
  try {
    await negotiationStore.submitOffer(negotiation.value.id, offerAmount.value)
    offerAmount.value = null
    await negotiationStore.fetchOffers(negotiation.value.id)
    await negotiationStore.fetchMessages(negotiation.value.id)
    showSuccess('Offer Submitted', 'Your offer has been sent to the vendor.')
  } catch (error) {
    showError('Offer Failed', error.message)
  }
}

const handleAcceptOffer = async (offerId) => {
  try {
    const deal = await negotiationStore.acceptOffer(offerId)
    await negotiationStore.fetchNegotiationById(negotiation.value.id)
    showSuccess('Offer Accepted', 'Proceeding to checkout...')
    navigateTo(`/deals/${deal.id}/checkout`)
  } catch (error) {
    showError('Accept Failed', error.message)
  }
}

const handleRejectOffer = async (offerId) => {
  try {
    await negotiationStore.rejectOffer(offerId)
    await negotiationStore.fetchOffers(negotiation.value.id)
    await negotiationStore.fetchMessages(negotiation.value.id)
    showSuccess('Offer Rejected', 'The offer has been rejected.')
  } catch (error) {
    showError('Reject Failed', error.message)
  }
}

const handleSubmitCounterOffer = async () => {
  try {
    await negotiationStore.submitOffer(negotiation.value.id, counterOfferAmount.value)
    counterOfferAmount.value = null
    showCounterOffer.value = false
    await negotiationStore.fetchOffers(negotiation.value.id)
    await negotiationStore.fetchMessages(negotiation.value.id)
    showSuccess('Counter-Offer Sent', 'Your counter-offer has been submitted.')
  } catch (error) {
    showError('Counter-Offer Failed', error.message)
  }
}

const handleSendMessage = async () => {
  if (!newMessage.value.trim()) return
  
  try {
    await negotiationStore.sendMessage(negotiation.value.id, newMessage.value)
    newMessage.value = ''
    // Scroll to bottom
    nextTick(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
      }
    })
  } catch (error) {
    showError('Message Failed', error.message)
  }
}

onMounted(async () => {
  await negotiationStore.fetchNegotiationById(route.params.id)
  if (negotiation.value) {
    await negotiationStore.fetchMessages(route.params.id)
    // In a real app, you would also fetch offers
    // await negotiationStore.fetchOffers(route.params.id)
  }
})

onUnmounted(() => {
  negotiationStore.clearCurrentNegotiation()
})
</script>
