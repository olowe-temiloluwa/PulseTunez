<template>
  <div class="min-h-screen bg-white dark:bg-gray-900">
    <!-- Header -->
    <div class="bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-800 dark:to-emerald-800 py-6">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between">
          <div>
            <NuxtLink to="/negotiations" class="text-white/80 hover:text-white flex items-center mb-2">
              <Icon name="heroicons:arrow-left" class="w-5 h-5 mr-1" />
              Back to Negotiations
            </NuxtLink>
            <h1 class="text-2xl font-bold text-white">Negotiated Deal Checkout</h1>
          </div>
          <div class="text-right">
            <p class="text-white/80 text-sm">Deal ID</p>
            <p class="text-white font-mono">{{ dealId }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="negotiationStore.loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>

      <!-- Checkout Content -->
      <div v-else-if="deal" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column: Order Summary -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Product Details -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Product Details</h2>
            <div class="flex items-start space-x-4">
              <img
                :src="deal.product?.image || 'https://via.placeholder.com/100'"
                :alt="deal.product?.name"
                class="w-24 h-24 object-cover rounded-lg"
              />
              <div class="flex-1">
                <h3 class="text-lg font-medium text-gray-900 dark:text-white">
                  {{ deal.product?.name || 'Product' }}
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Quantity: {{ deal.quantity }}
                </p>
              </div>
            </div>
          </div>

          <!-- Price Comparison -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Price Breakdown</h2>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-gray-600 dark:text-gray-400">Original Price</span>
                <span class="text-gray-900 dark:text-white line-through">
                  {{ negotiationStore.formatCurrency(deal.originalPrice * deal.quantity) }}
                </span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600 dark:text-gray-400">Negotiated Price</span>
                <span class="text-green-600 dark:text-green-400 font-semibold">
                  {{ negotiationStore.formatCurrency(deal.agreedPrice * deal.quantity) }}
                </span>
              </div>
              <div class="flex justify-between items-center bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                <span class="text-green-800 dark:text-green-200 font-medium">You Save</span>
                <span class="text-green-600 dark:text-green-400 font-bold">
                  {{ negotiationStore.formatCurrency((deal.originalPrice - deal.agreedPrice) * deal.quantity) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Shipping Address</h2>
            <div class="space-y-4">
              <div v-if="shippingAddresses.length > 0">
                <div
                  v-for="address in shippingAddresses"
                  :key="address.id"
                  @click="selectedAddress = address.id"
                  :class="[
                    'p-4 rounded-lg border-2 cursor-pointer transition-colors',
                    selectedAddress === address.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  ]"
                >
                  <div class="flex items-start justify-between">
                    <div>
                      <p class="font-medium text-gray-900 dark:text-white">{{ address.label }}</p>
                      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {{ address.firstName }} {{ address.lastName }}
                      </p>
                      <p class="text-sm text-gray-600 dark:text-gray-400">
                        {{ address.street }}
                      </p>
                      <p class="text-sm text-gray-600 dark:text-gray-400">
                        {{ address.city }}, {{ address.localGovernment }}
                      </p>
                      <p class="text-sm text-gray-600 dark:text-gray-400">
                        {{ address.state }}, {{ address.postalCode }}
                      </p>
                      <p class="text-sm text-gray-600 dark:text-gray-400">
                        {{ address.country }}
                      </p>
                      <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {{ address.phone }}
                      </p>
                    </div>
                    <Icon
                      v-if="selectedAddress === address.id"
                      name="heroicons:check-circle"
                      class="w-6 h-6 text-blue-600 dark:text-blue-400"
                    />
                  </div>
                </div>
              </div>
              <button
                @click="showAddAddress = true"
                class="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center justify-center"
              >
                <Icon name="heroicons:plus" class="w-5 h-5 mr-2" />
                Add New Address
              </button>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Method</h2>
            <div class="space-y-3">
              <div
                @click="selectedPaymentMethod = 'card'"
                :class="[
                  'p-4 rounded-lg border-2 cursor-pointer transition-colors flex items-center',
                  selectedPaymentMethod === 'card'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                ]"
              >
                <Icon name="heroicons:credit-card" class="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                <div class="flex-1">
                  <p class="font-medium text-gray-900 dark:text-white">Card Payment</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Visa, Mastercard, Verve</p>
                </div>
                <Icon
                  v-if="selectedPaymentMethod === 'card'"
                  name="heroicons:check-circle"
                  class="w-6 h-6 text-blue-600 dark:text-blue-400"
                />
              </div>
              <div
                @click="selectedPaymentMethod = 'bank_transfer'"
                :class="[
                  'p-4 rounded-lg border-2 cursor-pointer transition-colors flex items-center',
                  selectedPaymentMethod === 'bank_transfer'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                ]"
              >
                <Icon name="heroicons:building-office-2" class="w-6 h-6 text-gray-600 dark:text-gray-400 mr-3" />
                <div class="flex-1">
                  <p class="font-medium text-gray-900 dark:text-white">Bank Transfer</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">Direct bank transfer</p>
                </div>
                <Icon
                  v-if="selectedPaymentMethod === 'bank_transfer'"
                  name="heroicons:check-circle"
                  class="w-6 h-6 text-blue-600 dark:text-blue-400"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Order Summary & Payment -->
        <div class="lg:col-span-1">
          <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 sticky top-6">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h2>
            
            <!-- Payment Timer -->
            <div v-if="deal.paymentExpiresAt" class="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-4">
              <div class="flex items-center text-red-800 dark:text-red-200">
                <Icon name="heroicons:clock" class="w-5 h-5 mr-2" />
                <div>
                  <p class="text-xs font-medium">Payment expires in</p>
                  <p class="text-lg font-bold">{{ formatExpiry(deal.paymentExpiresAt) }}</p>
                </div>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span class="text-gray-900 dark:text-white">
                  {{ negotiationStore.formatCurrency(deal.agreedPrice * deal.quantity) }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Shipping</span>
                <span class="text-gray-900 dark:text-white">
                  {{ negotiationStore.formatCurrency(shippingCost) }}
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600 dark:text-gray-400">Tax (7.5%)</span>
                <span class="text-gray-900 dark:text-white">
                  {{ negotiationStore.formatCurrency(tax) }}
                </span>
              </div>
              <div class="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div class="flex justify-between">
                  <span class="text-lg font-semibold text-gray-900 dark:text-white">Total</span>
                  <span class="text-lg font-bold text-green-600 dark:text-green-400">
                    {{ negotiationStore.formatCurrency(total) }}
                  </span>
                </div>
              </div>
            </div>

            <button
              @click="handleCheckout"
              :disabled="!selectedAddress || !selectedPaymentMethod || negotiationStore.loading || isExpired"
              class="w-full mt-6 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <Icon v-if="negotiationStore.loading" name="heroicons:arrow-path" class="w-5 h-5 mr-2 animate-spin" />
              <Icon v-else name="heroicons:lock-closed" class="w-5 h-5 mr-2" />
              {{ negotiationStore.loading ? 'Processing...' : isExpired ? 'Payment Expired' : 'Complete Payment' }}
            </button>

            <p class="text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
              <Icon name="heroicons:shield-check" class="w-4 h-4 inline mr-1" />
              Secure payment powered by Paystack
            </p>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div v-else class="text-center py-12">
        <Icon name="heroicons:exclamation-triangle" class="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 dark:text-white">Deal not found</h3>
        <NuxtLink to="/negotiations" class="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Back to Negotiations
        </NuxtLink>
      </div>
    </div>

    <!-- Add Address Modal -->
    <div v-if="showAddAddress" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add Shipping Address</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Label</label>
            <input v-model="newAddress.label" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" placeholder="Home, Office, etc." />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
              <input v-model="newAddress.firstName" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
              <input v-model="newAddress.lastName" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
            <input v-model="newAddress.phone" type="tel" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Street Address</label>
            <input v-model="newAddress.street" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
              <input v-model="newAddress.city" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">LGA</label>
              <input v-model="newAddress.localGovernment" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
              <input v-model="newAddress.state" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Postal Code</label>
              <input v-model="newAddress.postalCode" type="text" class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
            </div>
          </div>
        </div>
        <div class="flex space-x-3 mt-6">
          <button
            @click="showAddAddress = false"
            class="flex-1 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="handleAddAddress"
            class="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Address
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useNegotiationStore } from '~/stores/negotiations'

const route = useRoute()
const negotiationStore = useNegotiationStore()
const { showError, showSuccess, showWarning } = useAlert()

const dealId = route.params.id
const deal = ref(null)
const selectedAddress = ref(null)
const selectedPaymentMethod = ref('card')
const showAddAddress = ref(false)

// Mock shipping addresses (in real app, fetch from API)
const shippingAddresses = ref([
  {
    id: '1',
    label: 'Home',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+234 812 345 6789',
    street: '123 Main Street',
    city: 'Lagos',
    localGovernment: 'Ikeja',
    state: 'Lagos',
    postalCode: '100001',
    country: 'Nigeria',
    isDefault: true
  }
])

const newAddress = ref({
  label: '',
  firstName: '',
  lastName: '',
  phone: '',
  street: '',
  city: '',
  localGovernment: '',
  state: '',
  postalCode: '',
  country: 'Nigeria'
})

const shippingCost = computed(() => 5000) // Fixed shipping cost
const tax = computed(() => {
  if (!deal.value) return 0
  const subtotal = deal.value.agreedPrice * deal.value.quantity
  return subtotal * 0.075 // 7.5% VAT
})

const total = computed(() => {
  if (!deal.value) return 0
  const subtotal = deal.value.agreedPrice * deal.value.quantity
  return subtotal + shippingCost.value + tax.value
})

const isExpired = computed(() => {
  if (!deal.value?.paymentExpiresAt) return false
  return new Date(deal.value.paymentExpiresAt) < new Date()
})

const formatExpiry = (dateString) => {
  const expiry = new Date(dateString)
  const now = new Date()
  const diff = expiry - now

  if (diff <= 0) return 'Expired'

  const minutes = Math.floor(diff / (1000 * 60))

  if (minutes > 60) {
    const hours = Math.floor(minutes / 60)
    return `${hours}h ${minutes % 60}m`
  }

  return `${minutes}m`
}

const handleAddAddress = () => {
  const address = {
    id: Date.now().toString(),
    ...newAddress.value
  }
  shippingAddresses.value.push(address)
  selectedAddress.value = address.id
  showAddAddress.value = false
  // Reset form
  newAddress.value = {
    label: '',
    firstName: '',
    lastName: '',
    phone: '',
    street: '',
    city: '',
    localGovernment: '',
    state: '',
    postalCode: '',
    country: 'Nigeria'
  }
}

const handleCheckout = async () => {
  if (!selectedAddress.value || !selectedPaymentMethod.value) {
    showWarning('Missing Information', 'Please select shipping address and payment method')
    return
  }

  if (isExpired.value) {
    showError('Payment Expired', 'Payment has expired. Please start a new negotiation.')
    navigateTo('/negotiations')
    return
  }

  try {
    const checkoutData = await negotiationStore.initiateDealCheckout(
      dealId,
      selectedAddress.value,
      selectedPaymentMethod.value
    )

    // In a real app, redirect to Paystack checkout
    // window.location.href = checkoutData.paymentTransaction.authorizationUrl
    
    showSuccess('Checkout Initiated', 'Redirecting to payment gateway...')
    // For demo, just show success
    showSuccess('Checkout Successful', 'Your order has been placed successfully!')
  } catch (error) {
    showError('Checkout Failed', error.message)
  }
}

onMounted(async () => {
  // Set default address
  if (shippingAddresses.value.length > 0) {
    selectedAddress.value = shippingAddresses.value[0].id
  }

  // Fetch deal details
  deal.value = await negotiationStore.fetchDeal(dealId)
})
</script>
