<template>
  <div class="dashboard">
    <h1>System Overview</h1>
    <p class="subtitle">PKI Certificate Authority Metrics & Activity</p>

    <!-- Metrics Cards Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <h3>Total Students</h3>
        <p class="value">{{ stats.totalStudents }}</p>
      </div>
      <div class="stat-card success">
        <h3>Active Cards</h3>
        <p class="value">{{ stats.activeCards }}</p>
      </div>
      <div class="stat-card warning">
        <h3>Pending Approvals</h3>
        <p class="value">{{ stats.pendingApprovals }}</p>
      </div>
      <div class="stat-card danger">
        <h3>Revoked Certificates</h3>
        <p class="value">{{ stats.revokedCertificates }}</p>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions">
      <h2>Quick Actions</h2>
      <div class="action-buttons">
        <router-link to="/admin/register" class="btn primary">+ Register New Student</router-link>
        <router-link to="/admin/students" class="btn secondary">View All Students</router-link>
        <router-link to="/admin/cards" class="btn secondary">Manage Issuing CA</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiClient from '@/api/axios'

const stats = ref({
  totalStudents: 0,
  activeCards: 0,
  pendingApprovals: 0,
  revokedCertificates: 0
})

onMounted(async () => {
  try {
    const response = await apiClient.get('/admin/stats')
    stats.value = response.data
  } catch (err) {
    console.error('Failed to load dashboard metrics:', err)
  }
})
</script>

<style scoped>
.dashboard h1 {
  margin: 0;
  font-size: 1.8rem;
  color: #0f172a;
}

.subtitle {
  color: #64748b;
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border-left: 5px solid #3b82f6;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.stat-card.success { border-left-color: #10b981; }
.stat-card.warning { border-left-color: #f59e0b; }
.stat-card.danger { border-left-color: #ef4444; }

.stat-card h3 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #64748b;
  text-transform: uppercase;
}

.stat-card .value {
  margin: 0;
  font-size: 2rem;
  font-weight: bold;
  color: #1e293b;
}

.quick-actions h2 {
  font-size: 1.2rem;
  color: #1e293b;
  margin-bottom: 1rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.25rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  display: inline-block;
}

.btn.primary {
  background-color: #2563eb;
  color: white;
}

.btn.secondary {
  background-color: #e2e8f0;
  color: #1e293b;
}
</style>