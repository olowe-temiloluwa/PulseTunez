<template>
  <Transition
    enter-active-class="transition ease-out duration-200"
    enter-from-class="opacity-0 scale-95"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition ease-in duration-150"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog">
      <!-- Backdrop -->
      <div 
        @click="close"
        class="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      ></div>

      <!-- Modal -->
      <div class="relative w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-purple-500 to-blue-500 px-4 py-3 flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <Icon name="heroicons:chat-bubble-left-right" class="w-5 h-5 text-white" />
            <h3 class="text-base font-semibold text-white">Make an Offer</h3>
          </div>
          <button
            @click="close"
            class="text-white/80 hover:text-white transition-colors p-1"
          >
            <Icon name="heroicons:x-mark" class="w-5 h-5" />
          </button>
        </div>

        <!-- Content -->
        <div class="p-4 space-y-4">
          <!-- Product Mini -->
          <div class="flex items-center space-x-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
            <img
              :src="product?.image"
              :alt="product?.name"
              class="w-12 h-12 object-cover rounded-lg"
            />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ product?.name }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Qty: {{ quantity }}</p>
            </div>
            <p class="text-sm font-bold text-blue-600 dark:text-blue-400">
              {{ formatCurrency(product?.price * quantity) }}
            </p>
          </div>

          <!-- Min Price Badge -->
          <div class="flex items-center space-x-2 text-xs">
            <Icon name="heroicons:information-circle" class="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span class="text-gray-600 dark:text-gray-400">Min: <span class="font-semibold text-purple-600 dark:text-purple-400">{{ formatCurrency(minimumPrice) }}</span></span>
          </div>

          <!-- Offer Input -->
          <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Your Offer
            </label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₦</span>
              <input
                v-model.number="offerAmount"
                type="number"
                :min="minimumPrice"
                :max="product?.price * quantity"
                @input="validateOffer"
                class="w-full pl-8 pr-3 py-2.5 border rounded-lg text-sm font-semibold focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white dark:border-gray-600"
                :class="{
                  'border-red-300 dark:border-red-600 focus:ring-red-500': offerError,
                  'border-gray-300 dark:border-gray-600': !offerError
                }"
                placeholder="Enter amount"
              />
            </div>
            <p v-if="offerError" class="mt-1 text-xs text-red-600 dark:text-red-400">
              {{ offerError }}
            </p>
          </div>

          <!-- Savings -->
          <div v-if="offerAmount && offerAmount >= minimumPrice && offerAmount <= (product?.price * quantity)" class="flex items-center justify-between bg-green-50 dark:bg-green-900/20 rounded-lg px-3 py-2">
            <span class="text-xs text-green-700 dark:text-green-300">You save</span>
            <span class="text-sm font-bold text-green-600 dark:text-green-400">
              {{ formatCurrency((product?.price * quantity) - offerAmount) }}
            </span>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-4 py-3 bg-gray-50 dark:bg-gray-700/30">
          <button
            @click="submitOffer"
            :disabled="!isValidOffer || loading"
            class="w-full px-3 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg hover:from-purple-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
          >
            <Icon v-if="loading" name="heroicons:arrow-path" class="w-4 h-4 mr-1.5 animate-spin" />
            <Icon v-else name="heroicons:paper-airplane" class="w-4 h-4 mr-1.5" />
            {{ loading ? 'Sending...' : 'Send Offer' }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  product: {
    type: Object,
    default: null
  },
  quantity: {
    type: Number,
    default: 1
  },
  minimumPrice: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['close', 'submit'])

const offerAmount = ref(null)
const loading = ref(false)
const offerError = ref('')

const suggestedOffer = computed(() => {
  if (!props.product) return 0
  // Suggest 80% of original price as starting point
  return Math.floor((props.product.price * props.quantity) * 0.8)
})

const isValidOffer = computed(() => {
  return offerAmount.value && 
         offerAmount.value >= props.minimumPrice && 
         offerAmount.value <= (props.product?.price * props.quantity) &&
         !offerError.value
})

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const validateOffer = () => {
  offerError.value = ''
  
  if (!offerAmount.value) {
    return
  }

  if (offerAmount.value < props.minimumPrice) {
    offerError.value = `Offer must be at least ${formatCurrency(props.minimumPrice)}`
    return
  }

  if (offerAmount.value > (props.product?.price * props.quantity)) {
    offerError.value = `Offer cannot exceed the listed price of ${formatCurrency(props.product?.price * props.quantity)}`
    return
  }
}

const close = () => {
  offerAmount.value = null
  offerError.value = ''
  emit('close')
}

const submitOffer = () => {
  if (!isValidOffer.value) return
  
  loading.value = true
  emit('submit', offerAmount.value)
  
  // Reset after a short delay
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

// Reset when modal opens/closes
watch(() => props.show, (newVal) => {
  if (newVal) {
    offerAmount.value = suggestedOffer.value
    validateOffer()
  } else {
    offerAmount.value = null
    offerError.value = ''
  }
})
</script>
