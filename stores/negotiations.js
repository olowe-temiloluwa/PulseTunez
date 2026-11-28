import { defineStore } from 'pinia'

export const useNegotiationStore = defineStore('negotiations', {
  state: () => ({
    negotiations: [],
    currentNegotiation: null,
    currentOffers: [],
    currentMessages: [],
    loading: false,
    error: null
  }),

  getters: {
    activeNegotiations: (state) => 
      state.negotiations.filter(n => 
        ['OPEN', 'CUSTOMER_OFFERED', 'VENDOR_COUNTERED', 'CUSTOMER_COUNTERED'].includes(n.status)
      ),
    
    agreedDeals: (state) => 
      state.negotiations.filter(n => 
        ['AGREED', 'PAYMENT_PENDING'].includes(n.status)
      ),
    
    expiredNegotiations: (state) => 
      state.negotiations.filter(n => 
        ['EXPIRED', 'PAYMENT_EXPIRED', 'REJECTED', 'CANCELLED'].includes(n.status)
      ),
    
    awaitingResponse: (state) => {
      // For customer: waiting for vendor response
      return state.negotiations.filter(n => 
        n.status === 'CUSTOMER_OFFERED' || n.status === 'CUSTOMER_COUNTERED'
      )
    },
    
    pendingOffer: (state) => {
      if (!state.currentOffers.length) return null
      return state.currentOffers.find(o => o.status === 'PENDING')
    }
  },

  actions: {
    async fetchNegotiations(status = null) {
      this.loading = true
      this.error = null
      try {
        const query = status ? `?status=${status}` : ''
        const response = await fetch(`/api/negotiations${query}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          this.negotiations = data.data.negotiations || data.data
        }
      } catch (error) {
        // Fallback to empty list when backend is not available
        console.warn('API not available, using empty list:', error)
        this.negotiations = []
      } finally {
        this.loading = false
      }
    },

    async createNegotiation(productId, quantity, initialOffer) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch('/api/negotiations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            productId,
            quantity,
            initialOffer
          })
        })
        const data = await response.json()
        if (data.success) {
          this.negotiations.unshift(data.data)
          return data.data
        } else {
          throw new Error(data.message || 'Failed to create negotiation')
        }
      } catch (error) {
        // Fallback to mock data for development when backend is not available
        console.warn('API not available, using mock data:', error)
        const mockNegotiation = {
          id: Date.now().toString(),
          productId,
          quantity,
          status: 'OPEN',
          originalPrice: 0, // Will be set from product
          currentOffer: initialOffer,
          agreedPrice: null,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          product: null, // Will be populated
          customer: { id: 'customer-1', name: 'Customer' },
          vendor: { id: 'vendor-1', name: 'PulseTunez Store' }
        }
        this.negotiations.unshift(mockNegotiation)
        return mockNegotiation
      } finally {
        this.loading = false
      }
    },

    async fetchNegotiationById(id) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/negotiations/${id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          this.currentNegotiation = data.data
          return data.data
        }
      } catch (error) {
        // Fallback to local data when backend is not available
        console.warn('API not available, using local data:', error)
        const negotiation = this.negotiations.find(n => n.id === id)
        if (negotiation) {
          this.currentNegotiation = negotiation
          return negotiation
        }
        throw new Error('Negotiation not found')
      } finally {
        this.loading = false
      }
    },

    async cancelNegotiation(id) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/negotiations/${id}/cancel`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          const index = this.negotiations.findIndex(n => n.id === id)
          if (index !== -1) {
            this.negotiations[index].status = 'CANCELLED'
          }
          if (this.currentNegotiation?.id === id) {
            this.currentNegotiation.status = 'CANCELLED'
          }
          return true
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to cancel negotiation:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async submitOffer(negotiationId, amount) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/negotiations/${negotiationId}/offers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ amount })
        })
        const data = await response.json()
        if (data.success) {
          this.currentOffers.push(data.data)
          // Update current offer in negotiation
          if (this.currentNegotiation) {
            this.currentNegotiation.currentOffer = amount
          }
          return data.data
        } else {
          throw new Error(data.message || 'Failed to submit offer')
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to submit offer:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async acceptOffer(offerId) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/offers/${offerId}/accept`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          // Update offer status
          const offer = this.currentOffers.find(o => o.id === offerId)
          if (offer) {
            offer.status = 'ACCEPTED'
          }
          // Update negotiation status
          if (this.currentNegotiation) {
            this.currentNegotiation.status = 'AGREED'
            this.currentNegotiation.agreedPrice = data.data.deal.agreedPrice
          }
          return data.data.deal
        } else {
          throw new Error(data.message || 'Failed to accept offer')
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to accept offer:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async rejectOffer(offerId) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/offers/${offerId}/reject`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          const offer = this.currentOffers.find(o => o.id === offerId)
          if (offer) {
            offer.status = 'REJECTED'
          }
          return true
        } else {
          throw new Error(data.message || 'Failed to reject offer')
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to reject offer:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async withdrawOffer(offerId) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/offers/${offerId}/withdraw`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          const offer = this.currentOffers.find(o => o.id === offerId)
          if (offer) {
            offer.status = 'WITHDRAWN'
          }
          return true
        } else {
          throw new Error(data.message || 'Failed to withdraw offer')
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to withdraw offer:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchMessages(negotiationId) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/negotiations/${negotiationId}/messages`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          this.currentMessages = data.data.messages
          return data.data.messages
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch messages:', error)
      } finally {
        this.loading = false
      }
    },

    async sendMessage(negotiationId, message) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/negotiations/${negotiationId}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ message })
        })
        const data = await response.json()
        if (data.success) {
          this.currentMessages.push(data.data)
          return data.data
        } else {
          throw new Error(data.message || 'Failed to send message')
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to send message:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDeal(dealId) {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/deals/${dealId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        const data = await response.json()
        if (data.success) {
          return data.data
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to fetch deal:', error)
      } finally {
        this.loading = false
      }
    },

    async initiateDealCheckout(dealId, shippingAddressId, paymentMethod = 'card') {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`/api/deals/${dealId}/checkout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            shippingAddressId,
            paymentMethod
          })
        })
        const data = await response.json()
        if (data.success) {
          return data.data
        } else {
          throw new Error(data.message || 'Failed to initiate checkout')
        }
      } catch (error) {
        this.error = error.message
        console.error('Failed to initiate checkout:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    clearCurrentNegotiation() {
      this.currentNegotiation = null
      this.currentOffers = []
      this.currentMessages = []
    },

    // Helper to format currency
    formatCurrency(amount) {
      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(amount)
    },

    // Helper to get status badge color
    getStatusColor(status) {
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
    },

    // Helper to get status label
    getStatusLabel(status) {
      const labels = {
        'OPEN': 'Open',
        'CUSTOMER_OFFERED': 'Offer Sent',
        'VENDOR_COUNTERED': 'Counter-Offer Received',
        'CUSTOMER_COUNTERED': 'Counter-Offer Sent',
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
  }
})
