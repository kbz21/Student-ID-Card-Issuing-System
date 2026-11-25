<template>
  <div class="cards-management-page">
    <header class="page-header">
      <div>
        <h1>Card & Certificate Management</h1>
        <p class="subtitle">Monitor PKI certificate statuses and manage card issuance queues</p>
      </div>
      <button
        @click="processPendingBatch"
        class="btn-primary"
        :disabled="processingBatch || pendingCount === 0"
      >
        <span v-if="processingBatch">Processing Queue...</span>
        <span v-else>Issue Pending Cards ({{ pendingCount }})</span>
      </button>
    </header>

    <!-- Tab Navigation -->
    <div class="tabs">
      <button
        :class="['tab-btn', { active: activeTab === 'all' }]"
        @click="activeTab = 'all'"
      >
        All Records
      </button>
      <button
        :class="['tab-btn', { active: activeTab === 'ISSUED' }]"
        @click="activeTab = 'ISSUED'"
      >
        Issued
      </button>
      <button
        :class="['tab-btn', { active: activeTab === 'PENDING' }]"
        @click="activeTab = 'PENDING'"
      >
        Pending Queue
      </button>
      <button
        :class="['tab-btn', { active: activeTab === 'REVOKED' }]"
        @click="activeTab = 'REVOKED'"
      >
        Revoked
      </button>
    </div>

    <!-- Cards Table -->
    <div class="table-container">
      <div v-if="loading" class="loading-state">
        <p>Loading certificate and card registry...</p>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Cardholder Name</th>
            <th>Certificate Serial</th>
            <th>Issuer CA</th>
            <th>Issue Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="card in filteredCards" :key="card.id">
            <td class="font-mono">{{ card.studentId }}</td>
            <td class="font-bold">{{ card.studentName }}</td>
            <td class="font-mono text-xs">{{ card.serialNumber || 'N/A' }}</td>
            <td>{{ card.issuer || 'System CA' }}</td>
            <td>{{ formatDate(card.issuedAt) }}</td>
            <td>
              <span :class="['badge', card.status.toLowerCase()]">
                {{ card.status }}
              </span>
            </td>
            <td class="actions-cell">
              <button
                v-if="card.status === 'PENDING'"
                @click="issueCard(card.studentId)"
                class="btn-action generate"
              >
                Issue Now
              </button>
              <button
                v-if="card.status === 'ISSUED'"
                @click="revokeCard(card.studentId)"
                class="btn-action revoke"
              >
                Revoke
              </button>
              <a
                v-if="card.status === 'ISSUED' && card.downloadUrl"
                :href="card.downloadUrl"
                target="_blank"
                class="btn-action download"
              >
                Download PDF
              </a>
            </td>
          </tr>
          <tr v-if="filteredCards.length === 0">
            <td colspan="7" class="empty-state">No cards matching the selected criteria.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import apiClient from '@/api/axios'

const cards = ref([])
const loading = ref(false)
const processingBatch = ref(false)
const activeTab = ref('all')

const fetchCards = async () => {
  loading.value = true
  try {
    const response = await apiClient.get('/admin/cards')
    cards.value = response.data
  } catch (err) {
    console.error('Failed to fetch cards:', err)
  } finally {
    loading.value = false
  }
}

const filteredCards = computed(() => {
  if (activeTab.value === 'all') return cards.value
  return cards.value.filter(card => card.status === activeTab.value)
})

const pendingCount = computed(() => {
  return cards.value.filter(card => card.status === 'PENDING').length
})

const issueCard = async (studentId) => {
  try {
    await apiClient.post(`/admin/cards/generate/${studentId}`)
    alert('Card and digital certificate issued successfully!')
    await fetchCards()
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to issue card.')
  }
}

const revokeCard = async (studentId) => {
  if (!confirm('Are you sure you want to revoke this student card?')) return
  try {
    await apiClient.post(`/admin/certificates/revoke/${studentId}`)
    alert('Certificate revoked.')
    await fetchCards()
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to revoke card.')
  }
}

const processPendingBatch = async () => {
  if (!confirm(`Are you sure you want to process all ${pendingCount.value} pending cards?`)) return

  processingBatch.value = true
  try {
    await apiClient.post('/admin/cards/process-batch')
    alert('Batch processing initiated successfully!')
    await fetchCards()
  } catch (err) {
    alert(err.response?.data?.message || 'Batch processing failed.')
  } finally {
    processingBatch.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(() => {
  fetchCards()
})
</script>

<style scoped>
.cards-management-page {
  padding: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: #1a202c;
}

.subtitle {
  margin: 0.25rem 0 0 0;
  color: #718096;
  font-size: 0.9rem;
}

.tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid #edf2f7;
}

.tab-btn {
  padding: 0.6rem 1.2rem;
  border: none;
  background: none;
  font-size: 0.9rem;
  font-weight: 600;
  color: #718096;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
}

.tab-btn.active {
  color: #3182ce;
  border-bottom-color: #3182ce;
}

.table-container {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.data-table th, .data-table td {
  padding: 0.85rem 1rem;
  border-bottom: 1px solid #edf2f7;
}

.data-table th {
  background-color: #f7fafc;
  color: #4a5568;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.font-mono { font-family: monospace; }
.text-xs { font-size: 0.75rem; }
.font-bold { font-weight: 600; color: #2d3748; }

.badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.issued { background-color: #c6f6d5; color: #22543d; }
.badge.pending { background-color: #feebc8; color: #742a2a; }
.badge.revoked { background-color: #fed7d7; color: #9b2c2c; }

.actions-cell {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  padding: 0.35rem 0.65rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
  text-decoration: none;
}

.btn-action.generate {
  background-color: #ebf8ff;
  color: #2b6cb0;
}

.btn-action.revoke {
  background-color: #fff5f5;
  color: #c53030;
}

.btn-action.download {
  background-color: #edf2f7;
  color: #2d3748;
}

.btn-primary {
  background-color: #3182ce;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 2.5rem;
  color: #a0aec0;
}
</style>