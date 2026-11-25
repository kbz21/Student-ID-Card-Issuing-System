<template>
  <div class="my-card-page">
    <header class="page-header">
      <div>
        <h1>My Digital Student ID</h1>
        <p class="subtitle">Official PKI-verified digital identification card</p>
      </div>
      <div v-if="card" class="header-actions">
        <a :href="card.downloadUrl" target="_blank" class="btn-primary" v-if="card.status === 'ISSUED'">
          Download PDF
        </a>
      </div>
    </header>

    <div v-if="loading" class="loading-state">
      <p>Retrieving digital ID card data...</p>
    </div>

    <div v-else-if="card && card.status === 'ISSUED'" class="card-display-container">
      <!-- Graphic Representation of Student ID Card -->
      <div class="id-card-preview">
        <div class="card-top-bar">
          <div class="university-brand">
            <span class="logo-icon">🎓</span>
            <div>
              <h3>UNIVERSITY STUDENT ID</h3>
              <p>OFFICIAL DIGITAL IDENTIFICATION</p>
            </div>
          </div>
        </div>

        <div class="card-body">
          <div class="photo-section">
            <img
              :src="card.photoUrl || '/default-avatar.png'"
              alt="Student Photo"
              class="card-photo"
            />
            <span class="status-tag active">VALID</span>
          </div>

          <div class="info-section">
            <div class="info-group">
              <label>FULL NAME</label>
              <p class="font-bold">{{ card.fullName }}</p>
            </div>

            <div class="info-group">
              <label>STUDENT ID</label>
              <p class="font-mono font-bold">{{ card.studentId }}</p>
            </div>

            <div class="info-grid-2">
              <div class="info-group">
                <label>DEPARTMENT</label>
                <p>{{ card.department }}</p>
              </div>
              <div class="info-group">
                <label>YEAR</label>
                <p>Year {{ card.academicYear }}</p>
              </div>
            </div>
          </div>

          <div class="qr-section">
            <div class="qr-placeholder">
              <img v-if="card.qrCodeUrl" :src="card.qrCodeUrl" alt="Verification QR Code" />
              <div v-else class="qr-fallback">QR</div>
            </div>
            <span class="qr-label">Scan to Verify</span>
          </div>
        </div>

        <div class="card-footer-bar">
          <span>Serial: <strong class="font-mono">{{ card.serialNumber }}</strong></span>
          <span>Expires: <strong>{{ formatDate(card.expiresAt) }}</strong></span>
        </div>
      </div>

      <!-- Certificate Security Metadata Panel -->
      <div class="security-meta-card">
        <h3>Security & Certificate Attributes</h3>
        <div class="meta-list">
          <div class="meta-item">
            <span class="label">Certificate Authority (CA):</span>
            <span class="value">{{ card.issuer || 'Issuing Certificate Authority' }}</span>
          </div>
          <div class="meta-item">
            <span class="label">X.509 Serial Number:</span>
            <span class="value font-mono">{{ card.serialNumber }}</span>
          </div>
          <div class="meta-item">
            <span class="label">Signature Algorithm:</span>
            <span class="value">SHA256withRSA (2048-bit)</span>
          </div>
          <div class="meta-item">
            <span class="label">Issuance Date:</span>
            <span class="value">{{ formatDate(card.issuedAt) }}</span>
          </div>
          <div class="meta-item">
            <span class="label">Expiration Date:</span>
            <span class="value">{{ formatDate(card.expiresAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Unissued/Pending State -->
    <div v-else class="pending-card-state">
      <div class="state-icon">💳</div>
      <h2>Digital ID Not Available</h2>
      <p>Your digital ID card has not been issued by the registrar yet.</p>
      <router-link to="/student" class="btn-secondary">Back to Dashboard</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiClient from '@/api/axios'

const card = ref(null)
const loading = ref(true)

const fetchCardData = async () => {
  loading.value = true
  try {
    const response = await apiClient.get('/student/card')
    card.value = response.data
  } catch (err) {
    console.error('Failed to load card data:', err)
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
  fetchCardData()
})
</script>

<style scoped>
.my-card-page {
  padding: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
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

.card-display-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

/* ID Card Graphical Layout */
.id-card-preview {
  width: 100%;
  max-width: 540px;
  background: linear-gradient(135deg, #ffffff 0%, #f7fafc 100%);
  border-radius: 12px;
  border: 1px solid #cbd5e0;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
}

.card-top-bar {
  background-color: #2b6cb0;
  color: white;
  padding: 1rem 1.25rem;
}

.university-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  font-size: 1.8rem;
}

.university-brand h3 {
  margin: 0;
  font-size: 1rem;
  letter-spacing: 0.05em;
}

.university-brand p {
  margin: 0;
  font-size: 0.65rem;
  opacity: 0.85;
  letter-spacing: 0.1em;
}

.card-body {
  display: flex;
  padding: 1.25rem;
  gap: 1rem;
  align-items: center;
}

.photo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.card-photo {
  width: 100px;
  height: 120px;
  object-fit: cover;
  border-radius: 6px;
  border: 2px solid #cbd5e0;
}

.status-tag.active {
  background-color: #38a169;
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
  letter-spacing: 0.05em;
}

.info-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.info-group label {
  display: block;
  font-size: 0.65rem;
  color: #a0aec0;
  font-weight: 700;
  letter-spacing: 0.05em;
  margin-bottom: 0.1rem;
}

.info-group p {
  margin: 0;
  font-size: 0.9rem;
  color: #2d3748;
}

.info-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.qr-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-placeholder {
  width: 80px;
  height: 80px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  background-color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.qr-placeholder img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qr-fallback {
  font-weight: bold;
  color: #a0aec0;
}

.qr-label {
  font-size: 0.65rem;
  color: #718096;
  margin-top: 0.25rem;
}

.card-footer-bar {
  background-color: #edf2f7;
  padding: 0.5rem 1.25rem;
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #4a5568;
  border-top: 1px solid #e2e8f0;
}

/* Security Meta Card */
.security-meta-card {
  width: 100%;
  max-width: 540px;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 1.25rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.security-meta-card h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1rem;
  color: #2d3748;
}

.meta-list .meta-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f7fafc;
  font-size: 0.85rem;
}

.meta-item .label { color: #718096; }
.meta-item .value { font-weight: 600; color: #2d3748; }

.pending-card-state {
  text-align: center;
  padding: 4rem 2rem;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  max-width: 480px;
  margin: 0 auto;
}

.state-icon { font-size: 3rem; margin-bottom: 1rem; }
.pending-card-state h2 { margin: 0 0 0.5rem 0; color: #2d3748; }
.pending-card-state p { color: #718096; margin-bottom: 1.5rem; }

.btn-primary {
  background-color: #3182ce;
  color: white;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
}

.btn-secondary {
  background-color: #edf2f7;
  color: #2d3748;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
}

.font-mono { font-family: monospace; }
.font-bold { font-weight: 600; }
.loading-state { text-align: center; padding: 3rem; color: #a0aec0; }

@media (max-width: 580px) {
  .card-body {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .info-grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>