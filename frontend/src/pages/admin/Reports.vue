<template>
  <div class="reports-page">
    <header class="page-header">
      <div>
        <h1>Audit & Activity Reports</h1>
        <p class="subtitle">Review system logs, PKI certificate issuances, and security events</p>
      </div>
      <div class="export-actions">
        <button @click="exportReport('csv')" class="btn-secondary" :disabled="exporting">
          Export CSV
        </button>
        <button @click="exportReport('pdf')" class="btn-primary" :disabled="exporting">
          Export PDF Audit Log
        </button>
      </div>
    </header>

    <!-- Filters -->
    <div class="filter-card">
      <div class="filter-group">
        <label for="eventType">Event Type</label>
        <select id="eventType" v-model="selectedType" @change="fetchAuditLogs">
          <option value="">All Events</option>
          <option value="CERT_ISSUANCE">Certificate Issuance</option>
          <option value="CERT_REVOCATION">Certificate Revocation</option>
          <option value="USER_LOGIN">User Login / Auth</option>
          <option value="STUDENT_REGISTRATION">Student Registration</option>
        </select>
      </div>

      <div class="filter-group">
        <label for="startDate">From Date</label>
        <input id="startDate" type="date" v-model="startDate" @change="fetchAuditLogs" />
      </div>

      <div class="filter-group">
        <label for="endDate">To Date</label>
        <input id="endDate" type="date" v-model="endDate" @change="fetchAuditLogs" />
      </div>
    </div>

    <!-- Audit Logs Table -->
    <div class="table-container">
      <div v-if="loading" class="loading-state">
        <p>Loading activity logs...</p>
      </div>

      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Event</th>
            <th>Triggered By</th>
            <th>Target Reference</th>
            <th>Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="log in logs" :key="log.id">
            <td class="font-mono text-xs">{{ formatDate(log.timestamp) }}</td>
            <td class="font-bold">{{ formatEventType(log.eventType) }}</td>
            <td>{{ log.operator || 'System' }}</td>
            <td class="font-mono text-xs">{{ log.targetId || 'N/A' }}</td>
            <td>
              <span :class="['badge', log.status.toLowerCase()]">
                {{ log.status }}
              </span>
            </td>
            <td class="details-text">{{ log.details }}</td>
          </tr>
          <tr v-if="logs.length === 0">
            <td colspan="6" class="empty-state">No activity logs found matching the filter criteria.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiClient from '@/api/axios'

const logs = ref([])
const loading = ref(false)
const exporting = ref(false)

const selectedType = ref('')
const startDate = ref('')
const endDate = ref('')

const fetchAuditLogs = async () => {
  loading.value = true
  try {
    const params = {
      type: selectedType.value || undefined,
      startDate: startDate.value || undefined,
      endDate: endDate.value || undefined
    }

    const response = await apiClient.get('/admin/reports/audit-logs', { params })
    logs.value = response.data
  } catch (err) {
    console.error('Failed to fetch audit logs:', err)
  } finally {
    loading.value = false
  }
}

const exportReport = async (format) => {
  exporting.value = true
  try {
    const response = await apiClient.get(`/admin/reports/export/${format}`, {
      responseType: 'blob',
      params: {
        type: selectedType.value || undefined,
        startDate: startDate.value || undefined,
        endDate: endDate.value || undefined
      }
    })

    // Handle file download
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `audit_report_${Date.now()}.${format}`)
    document.body.appendChild(link)
    link.click()
    link.remove()
  } catch (err) {
    alert('Failed to export audit report.')
  } finally {
    exporting.value = false
  }
}

const formatEventType = (type) => {
  if (!type) return ''
  return type.replace(/_/g, ' ')
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

onMounted(() => {
  fetchAuditLogs()
})
</script>

<style scoped>
.reports-page {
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

.export-actions {
  display: flex;
  gap: 0.75rem;
}

.filter-card {
  background-color: #ffffff;
  padding: 1rem 1.25rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  margin-bottom: 1.5rem;
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.filter-group label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #4a5568;
}

.filter-group select,
.filter-group input {
  padding: 0.5rem 0.75rem;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.875rem;
  background-color: white;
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
.details-text { font-size: 0.85rem; color: #4a5568; }

.badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.success { background-color: #c6f6d5; color: #22543d; }
.badge.failed { background-color: #fed7d7; color: #9b2c2c; }
.badge.warning { background-color: #feebc8; color: #742a2a; }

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

.btn-secondary {
  background-color: #edf2f7;
  color: #2d3748;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 2.5rem;
  color: #a0aec0;
}
</style>