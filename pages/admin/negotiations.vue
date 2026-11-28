<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Header -->
    <div class="bg-white dark:bg-gray-800 shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Negotiations</h1>
            <p class="text-gray-500 dark:text-gray-400 mt-1">Manage price negotiations and deals</p>
          </div>
          <button
            @click="exportNegotiations"
            class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Icon name="heroicons:document-arrow-down" class="w-5 h-5 mr-2" />
            Export
          </button>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
            <select
              v-model="filters.status"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="CUSTOMER_OFFERED">Customer Offered</option>
              <option value="VENDOR_COUNTERED">Vendor Countered</option>
              <option value="CUSTOMER_COUNTERED">Customer Countered</option>
              <option value="AGREED">Agreed</option>
              <option value="PAYMENT_PENDING">Payment Pending</option>
              <option value="PAID">Paid</option>
              <option value="REJECTED">Rejected</option>
              <option value="EXPIRED">Expired</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search</label>
            <input
              v-model="filters.search"
              type="text"
              placeholder="Product, customer, or vendor..."
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date Range</label>
            <select
              v-model="filters.dateRange"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
          <div class="flex items-end">
            <button
              @click="applyFilters"
              class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Total Negotiations</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ stats.total }}</p>
            </div>
            <Icon name="heroicons:chat-bubble-left-right" class="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Active</p>
              <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ stats.active }}</p>
            </div>
            <Icon name="heroicons:clock" class="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Agreed</p>
              <p class="text-2xl font-bold text-green-600 dark:text-green-400">{{ stats.agreed }}</p>
            </div>
            <Icon name="heroicons:check-circle" class="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Revenue from Deals</p>
              <p class="text-2xl font-bold text-purple-600 dark:text-purple-400">{{ formatCurrency(stats.revenue) }}</p>
            </div>
            <Icon name="heroicons:currency-naira" class="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </div>

      <!-- Negotiations Table -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead class="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Original Price</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Agreed Price</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-if="loading">
                <td colspan="7" class="px-6 py-12 text-center">
                  <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </td>
              </tr>
              <tr v-else-if="filteredNegotiations.length === 0">
                <td colspan="7" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                  No negotiations found
                </td>
              </tr>
              <tr v-else v-for="negotiation in filteredNegotiations" :key="negotiation.id">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <img
                      :src="negotiation.product?.image || 'https://via.placeholder.com/40'"
                      :alt="negotiation.product?.name"
                      class="h-10 w-10 rounded-lg object-cover"
                    />
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900 dark:text-white">
                        {{ negotiation.product?.name || 'N/A' }}
                      </div>
                      <div class="text-xs text-gray-500 dark:text-gray-400">
                        Qty: {{ negotiation.quantity }}
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900 dark:text-white">
                    {{ negotiation.customer?.name || 'N/A' }}
                  </div>
                  <div class="text-xs text-gray-500 dark:text-gray-400">
                    {{ negotiation.customer?.email || '' }}
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {{ formatCurrency(negotiation.originalPrice) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                  <span v-if="negotiation.agreedPrice" class="text-green-600 dark:text-green-400 font-medium">
                    {{ formatCurrency(negotiation.agreedPrice) }}
                  </span>
                  <span v-else class="text-gray-500 dark:text-gray-400">
                    -
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    :class="[
                      'px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                      getStatusColor(negotiation.status)
                    ]"
                  >
                    {{ getStatusLabel(negotiation.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {{ formatDate(negotiation.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex space-x-2">
                    <button
                      @click="viewNegotiation(negotiation.id)"
                      class="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                    >
                      <Icon name="heroicons:eye" class="w-5 h-5" />
                    </button>
                    <button
                      v-if="['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED'].includes(negotiation.status)"
                      @click="cancelNegotiation(negotiation.id)"
                      class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                    >
                      <Icon name="heroicons:x-mark" class="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="bg-white dark:bg-gray-800 px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div class="flex-1 flex justify-between sm:hidden">
            <button class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800">
              Previous
            </button>
            <button class="ml-3 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800">
              Next
            </button>
          </div>
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700 dark:text-gray-300">
                Showing <span class="font-medium">1</span> to <span class="font-medium">{{ filteredNegotiations.length }}</span> of <span class="font-medium">{{ filteredNegotiations.length }}</span> results
              </p>
            </div>
            <div>
              <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button class="relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                  Previous
                </button>
                <button class="relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                  Next
                </button>
              </nav>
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
const { showError, showSuccess } = useAlert()

const loading = ref(false)
const filters = ref({
  status: '',
  search: '',
  dateRange: ''
})

const stats = ref({
  total: 0,
  active: 0,
  agreed: 0,
  revenue: 0
})

const filteredNegotiations = computed(() => {
  let negotiations = negotiationStore.negotiations

  if (filters.value.status) {
    negotiations = negotiations.filter(n => n.status === filters.value.status)
  }

  if (filters.value.search) {
    const search = filters.value.search.toLowerCase()
    negotiations = negotiations.filter(n => {
      const productName = n.product?.name?.toLowerCase() || ''
      const customerName = n.customer?.name?.toLowerCase() || ''
      const vendorName = n.vendor?.name?.toLowerCase() || ''
      return productName.includes(search) || customerName.includes(search) || vendorName.includes(search)
    })
  }

  if (filters.value.dateRange) {
    const now = new Date()
    const startDate = new Date()

    switch (filters.value.dateRange) {
      case 'today':
        startDate.setHours(0, 0, 0, 0)
        break
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
    }

    negotiations = negotiations.filter(n => new Date(n.createdAt) >= startDate)
  }

  return negotiations
})

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getStatusColor = (status) => {
  const colors = {
    'OPEN': 'bg-gray-100 text-gray-800',
    'CUSTOMER_OFFERED': 'bg-blue-100 text-blue-800',
    'VENDOR_COUNTERED': 'bg-purple-100 text-purple-800',
    'CUSTOMER_COUNTERED': 'bg-blue-100 text-blue-800',
    'AGREED': 'bg-green-100 text-green-800',
    'PAYMENT_PENDING': 'bg-yellow-100 text-yellow-800',
    'PAID': 'bg-green-100 text-green-800',
    'REJECTED': 'bg-red-100 text-red-800',
    'EXPIRED': 'bg-gray-100 text-gray-800',
    'CANCELLED': 'bg-gray-100 text-gray-800',
    'PAYMENT_EXPIRED': 'bg-red-100 text-red-800'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status) => {
  const labels = {
    'OPEN': 'Open',
    'CUSTOMER_OFFERED': 'Offer Sent',
    'VENDOR_COUNTERED': 'Countered',
    'CUSTOMER_COUNTERED': 'Countered',
    'AGREED': 'Agreed',
    'PAYMENT_PENDING': 'Payment Pending',
    'PAID': 'Paid',
    'REJECTED': 'Rejected',
    'EXPIRED': 'Expired',
    'CANCELLED': 'Cancelled',
    'PAYMENT_EXPIRED': 'Payment Expired'
  }
  return labels[status] || status
}

const applyFilters = () => {
  // Filters are applied via computed property
}

const viewNegotiation = (id) => {
  navigateTo(`/negotiations/${id}`)
}

const cancelNegotiation = async (id) => {
  try {
    await negotiationStore.cancelNegotiation(id)
    showSuccess('Cancelled', 'Negotiation cancelled successfully')
  } catch (error) {
    showError('Cancel Failed', error.message)
  }
}

const exportNegotiations = () => {
  // In a real app, this would generate a CSV/Excel file
  const data = filteredNegotiations.value.map(n => ({
    Product: n.product?.name,
    Customer: n.customer?.name,
    OriginalPrice: n.originalPrice,
    AgreedPrice: n.agreedPrice || 'N/A',
    Status: n.status,
    CreatedAt: n.createdAt
  }))
  
  console.log('Export data:', data)
  showInfo('Export', 'Export functionality would download CSV/Excel file')
}

const calculateStats = () => {
  const negotiations = negotiationStore.negotiations
  stats.value.total = negotiations.length
  stats.value.active = negotiations.filter(n => 
    ['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED'].includes(n.status)
  ).length
  stats.value.agreed = negotiations.filter(n => 
    ['AGREED', 'PAYMENT_PENDING', 'PAID'].includes(n.status)
  ).length
  stats.value.revenue = negotiations
    .filter(n => n.status === 'PAID' && n.agreedPrice)
    .reduce((sum, n) => sum + (n.agreedPrice * n.quantity), 0)
}

onMounted(async () => {
  loading.value = true
  try {
    // In a real app, fetch from admin endpoint
    // await negotiationStore.fetchNegotiations()
    
    // For demo, use mock data
    negotiationStore.negotiations = [
      {
        id: '1',
        product: { id: 4, name: 'Digital Piano Keyboard', image: 'https://picsum.photos/400/300?random=4' },
        customer: { id: 'c1', name: 'John Doe', email: 'john@example.com' },
        vendor: { id: 'v1', name: 'PulseTunez Store' },
        quantity: 1,
        status: 'AGREED',
        originalPrice: 599.99,
        currentOffer: 450,
        agreedPrice: 450,
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        product: { id: 7, name: 'Audio Interface 2x2', image: 'https://picsum.photos/400/300?random=7' },
        customer: { id: 'c2', name: 'Jane Smith', email: 'jane@example.com' },
        vendor: { id: 'v1', name: 'PulseTunez Store' },
        quantity: 2,
        status: 'CUSTOMER_OFFERED',
        originalPrice: 249.99,
        currentOffer: 200,
        agreedPrice: null,
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: '3',
        product: { id: 9, name: 'Recording Studio Bundle', image: 'https://picsum.photos/400/300?random=9' },
        customer: { id: 'c3', name: 'Bob Johnson', email: 'bob@example.com' },
        vendor: { id: 'v1', name: 'PulseTunez Store' },
        quantity: 1,
        status: 'PAID',
        originalPrice: 899.99,
        currentOffer: 650,
        agreedPrice: 650,
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
        createdAt: new Date(Date.now() - 172800000).toISOString()
      }
    ]
    
    calculateStats()
  } catch (error) {
    console.error('Failed to fetch negotiations:', error)
  } finally {
    loading.value = false
  }
})
</script>
