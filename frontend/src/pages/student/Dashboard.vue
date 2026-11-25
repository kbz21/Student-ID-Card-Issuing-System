<template>
  <div class="student-dashboard">
    <header class="dashboard-header">
      <div>
        <h1>Welcome, {{ studentProfile?.firstName || 'Student' }}!</h1>
        <p class="subtitle">Manage your digital ID card and security credentials</p>
      </div>
      <router-link to="/student/card" class="btn-primary">
        View Digital Card
      </router-link>
    </header>

    <div v-if="loading" class="loading-state">
      <p>Loading your dashboard details...</p>
    </div>

    <div v-else class="dashboard-grid">
      <!-- Digital ID Card Status Widget -->
      <div class="card status-widget">
        <div class="widget-header">
          <h3>ID Card Status</h3>
          <span :class="['badge', cardData?.status?.toLowerCase() || 'pending']">
            {{ cardData?.status || 'PENDING' }}
          </span>
        </div>

        <div v-if="cardData?.status === 'ISSUED'" class="status-info">
          <p class="status-description">Your digital ID card and PKI certificate are active and valid.</p>
          <div class="info-row">
            <span class="label">Issued On:</span>
            <span class="value">{{ formatDate(cardData.issuedAt) }}</span>
          </div>
          <div class="info-row">
            <span class="label">Expires On:</span>
            <span class="value">{{ formatDate(cardData.expiresAt) }}</span>
          </div>
          <div class="action-buttons">
            <router-link to="/student/card" class="btn-secondary">
              Preview Card
            </router-link>
            <a :href="cardData.downloadUrl" target="_blank" class="btn-outline">
              Download PDF
            </a>
          </div>
        </div>

        <div v-else class="status-info pending-state">
          <p>Your ID card has not been issued yet or is currently under administrative review.</p>
          <p class="subtext">Please contact the registrar office if you believe this is an error.</p>
        </div>
      </div>

      <!-- Quick Profile Summary -->
      <div class="card profile-summary font-sans">
        <h3>Profile Summary</h3>
        <div class="profile-details">
          <div class="detail-item">
            <span class="label">Full Name</span>
            <span class="value">{{ studentProfile?.fullName }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Student ID</span>
            <span class="value font-mono">{{ studentProfile?.studentId }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Department</span>
            <span class="value">{{ studentProfile?.department }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Academic Year</span>
            <span class="value">Year {{ studentProfile?.academicYear }}</span>
          </div>
        </div>
        <router-link to="/student/profile" class="link-profile">
          Edit Profile Details &rarr;
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiClient from '@/api/axios'

const studentProfile = ref(null)
const cardData = ref(null)
const loading = ref(true)

const fetchDashboardData = async () => {
  loading.value = true
  try {
    const [profileRes, cardRes] = await Promise.all([
      apiClient.get('/student/profile'),
      apiClient.get('/student/card')
    ])
    studentProfile.value = profileRes.data
    cardData.value = cardRes.data
  } catch (err) {
    console.error('Failed to load student dashboard:', err)
  } finally {
    loading.value = false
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
  fetchDashboardData()
})
</script>

<style scoped>
.student-dashboard {
  padding: 1.5rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: #1a202c;
}

.subtitle {
  margin: 0.25rem 0 0 0;
  color: #718096;
  font-size: 0.9rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 1.5rem;
}

.card {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #edf2f7;
}

.widget-header h3, .profile-summary h3 {
  margin: 0;
  font-size: 1.2rem;
  color: #2d3748;
}

.status-description {
  color: #4a5568;
  font-size: 0.95rem;
  margin-bottom: 1.25rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
}

.info-row .label { color: #718096; }
.info-row .value { font-weight: 600; color: #2d3748; }

.action-buttons {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.badge {
  padding: 0.25rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.issued { background-color: #c6f6d5; color: #22543d; }
.badge.pending { background-color: #feebc8; color: #742a2a; }

.profile-details {
  margin: 1.25rem 0;
}

.detail-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 0.85rem;
}

.detail-item .label {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: #a0aec0;
  font-weight: 600;
}

.detail-item .value {
  font-size: 0.95rem;
  color: #2d3748;
  font-weight: 500;
}

.link-profile {
  color: #3182ce;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
}

.btn-primary {
  background-color: #3182ce;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
}

.btn-secondary {
  background-color: #ebf8ff;
  color: #2b6cb0;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
}

.btn-outline {
  border: 1px solid #cbd5e0;
  color: #4a5568;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
}

.font-mono { font-family: monospace; }

.loading-state {
  text-align: center;
  padding: 3rem;
  color: #a0aec0;
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
</style>