<template>
  <div class="student-profile-page">
    <header class="page-header">
      <div>
        <router-link to="/admin/students" class="back-link">&larr; Back to Students List</router-link>
        <h1>Student Profile</h1>
      </div>
      <div v-if="student" class="header-actions">
        <button
          v-if="student.cardStatus !== 'ISSUED'"
          @click="issueCertificate"
          class="btn-primary"
          :disabled="actionLoading"
        >
          Issue Certificate & Card
        </button>
        <button
          v-else
          @click="revokeCertificate"
          class="btn-danger"
          :disabled="actionLoading"
        >
          Revoke Certificate
        </button>
      </div>
    </header>

    <div v-if="loading" class="loading-state">
      <p>Loading student profile...</p>
    </div>

    <div v-else-if="student" class="profile-grid">
      <!-- Info Card -->
      <div class="card info-card">
        <div class="avatar-section">
          <img
            :src="student.photoUrl || '/default-avatar.png'"
            alt="Student Photo"
            class="profile-avatar"
          />
          <h2>{{ student.fullName }}</h2>
          <span class="badge" :class="student.cardStatus?.toLowerCase() || 'pending'">
            {{ student.cardStatus || 'PENDING' }}
          </span>
        </div>

        <div class="details-list">
          <div class="detail-item">
            <span class="label">Student ID:</span>
            <span class="value font-mono">{{ student.studentId }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Email Address:</span>
            <span class="value">{{ student.email }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Department:</span>
            <span class="value">{{ student.department }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Academic Year:</span>
            <span class="value">Year {{ student.academicYear }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Phone:</span>
            <span class="value">{{ student.phone || 'N/A' }}</span>
          </div>
        </div>
      </div>

      <!-- Certificate & PKI Metadata Card -->
      <div class="card pki-card">
        <h3>PKI Certificate & Card Information</h3>

        <div v-if="student.certificate" class="certificate-details">
          <div class="detail-item">
            <span class="label">Certificate Serial Number:</span>
            <span class="value font-mono">{{ student.certificate.serialNumber }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Issuer CA:</span>
            <span class="value">{{ student.certificate.issuer }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Valid From:</span>
            <span class="value">{{ formatDate(student.certificate.validFrom) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Valid Until:</span>
            <span class="value">{{ formatDate(student.certificate.validTo) }}</span>
          </div>
          <div class="detail-item">
            <span class="label">Public Key Algorithm:</span>
            <span class="value">{{ student.certificate.algorithm || 'RSA 2048-bit' }}</span>
          </div>

          <div class="cert-actions">
            <a :href="student.certificate.downloadUrl" target="_blank" class="btn-secondary">
              Download X.509 Certificate (.crt)
            </a>
          </div>
        </div>

        <div v-else class="empty-cert-state">
          <p>No digital certificate issued yet for this student.</p>
          <p class="subtext">Click "Issue Certificate & Card" above to trigger PKI key pair creation and X.509 issuance.</p>
        </div>
      </div>
    </div>

    <div v-else class="error-state">
      <p>Student record not found.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import apiClient from '@/api/axios'

const route = useRoute()
const studentId = route.params.id

const student = ref(null)
const loading = ref(true)
const actionLoading = ref(false)

const fetchStudentProfile = async () => {
  loading.value = true
  try {
    const response = await apiClient.get(`/admin/students/${studentId}`)
    student.value = response.data
  } catch (err) {
    console.error('Failed to load student profile:', err)
  } finally {
    loading.value = false
  }
}

const issueCertificate = async () => {
  if (!confirm('Are you sure you want to issue a new certificate and card for this student?')) return

  actionLoading.value = true
  try {
    await apiClient.post(`/admin/cards/generate/${studentId}`)
    alert('Certificate issued successfully!')
    await fetchStudentProfile()
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to issue certificate.')
  } finally {
    actionLoading.value = false
  }
}

const revokeCertificate = async () => {
  if (!confirm('Warning: Revoking this certificate will invalidate the student ID card. Proceed?')) return

  actionLoading.value = true
  try {
    await apiClient.post(`/admin/certificates/revoke/${studentId}`)
    alert('Certificate revoked successfully.')
    await fetchStudentProfile()
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to revoke certificate.')
  } finally {
    actionLoading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchStudentProfile()
})
</script>

<style scoped>
.student-profile-page {
  padding: 1.5rem;
}

.back-link {
  color: #3182ce;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  display: inline-block;
  margin-bottom: 0.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2rem;
}

.page-header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: #1a202c;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
}

.card {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.avatar-section {
  text-align: center;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #edf2f7;
  margin-bottom: 1.5rem;
}

.profile-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e2e8f0;
  margin-bottom: 1rem;
}

.avatar-section h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.3rem;
  color: #2d3748;
}

.badge {
  padding: 0.25rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.issued { background-color: #c6f6d5; color: #22543d; }
.badge.pending { background-color: #feebc8; color: #742a2a; }
.badge.revoked { background-color: #fed7d7; color: #9b2c2c; }

.details-list .detail-item,
.certificate-details .detail-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f7fafc;
}

.detail-item .label {
  color: #718096;
  font-size: 0.875rem;
  font-weight: 500;
}

.detail-item .value {
  color: #2d3748;
  font-size: 0.875rem;
  font-weight: 600;
}

.font-mono {
  font-family: monospace;
}

.pki-card h3 {
  margin-top: 0;
  margin-bottom: 1.25rem;
  font-size: 1.15rem;
  color: #2d3748;
}

.cert-actions {
  margin-top: 1.5rem;
}

.empty-cert-state {
  padding: 2rem;
  text-align: center;
  background-color: #f7fafc;
  border-radius: 6px;
  color: #4a5568;
}

.empty-cert-state .subtext {
  font-size: 0.85rem;
  color: #a0aec0;
  margin-top: 0.5rem;
}

.btn-primary {
  background-color: #3182ce;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  cursor: pointer;
}

.btn-danger {
  background-color: #e53e3e;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  cursor: pointer;
}

.btn-secondary {
  display: inline-block;
  background-color: #edf2f7;
  color: #2d3748;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.875rem;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-state, .error-state {
  text-align: center;
  padding: 3rem;
  color: #a0aec0;
}

@media (max-width: 768px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}
</style>