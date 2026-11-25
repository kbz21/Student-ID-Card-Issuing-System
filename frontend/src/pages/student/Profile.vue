<template>
  <div class="student-profile-page">
    <header class="page-header">
      <div>
        <h1>My Profile</h1>
        <p class="subtitle">View and update your personal contact details</p>
      </div>
    </header>

    <div v-if="loading" class="loading-state">
      <p>Loading profile information...</p>
    </div>

    <div v-else-if="profile" class="profile-container">
      <!-- Success / Error Alerts -->
      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleUpdateProfile" class="profile-form">
        <!-- Photo and System Read-Only Info Header -->
        <div class="profile-card-header">
          <img
            :src="profile.photoUrl || '/default-avatar.png'"
            alt="Profile Avatar"
            class="avatar-img"
          />
          <div class="header-info">
            <h2>{{ profile.firstName }} {{ profile.lastName }}</h2>
            <p class="id-text">ID: <span class="font-mono">{{ profile.studentId }}</span></p>
            <span class="badge">{{ profile.department }} - Year {{ profile.academicYear }}</span>
          </div>
        </div>

        <div class="form-grid">
          <!-- First Name (Read-Only) -->
          <div class="form-group">
            <label>First Name</label>
            <input type="text" :value="profile.firstName" disabled class="input-disabled" />
          </div>

          <!-- Last Name (Read-Only) -->
          <div class="form-group">
            <label>Last Name</label>
            <input type="text" :value="profile.lastName" disabled class="input-disabled" />
          </div>

          <!-- Student ID (Read-Only) -->
          <div class="form-group">
            <label>Student ID Number</label>
            <input type="text" :value="profile.studentId" disabled class="input-disabled font-mono" />
          </div>

          <!-- Department (Read-Only) -->
          <div class="form-group">
            <label>Department</label>
            <input type="text" :value="profile.department" disabled class="input-disabled" />
          </div>

          <!-- Editable: Email -->
          <div class="form-group">
            <label for="email">Email Address *</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              :disabled="saving"
            />
          </div>

          <!-- Editable: Phone -->
          <div class="form-group">
            <label for="phone">Phone Number</label>
            <input
              id="phone"
              v-model="form.phone"
              type="tel"
              placeholder="+251 ..."
              :disabled="saving"
            />
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary" :disabled="saving">
            <span v-if="saving">Saving Changes...</span>
            <span v-else>Update Contact Info</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import apiClient from '@/api/axios'

const profile = ref(null)
const loading = ref(true)
const saving = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const form = reactive({
  email: '',
  phone: ''
})

const fetchProfile = async () => {
  loading.value = true
  try {
    const response = await apiClient.get('/student/profile')
    profile.value = response.data
    form.email = response.data.email || ''
    form.phone = response.data.phone || ''
  } catch (err) {
    console.error('Failed to load profile:', err)
  } finally {
    loading.value = false
  }
}

const handleUpdateProfile = async () => {
  saving.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    await apiClient.put('/student/profile', {
      email: form.email,
      phone: form.phone
    })
    successMessage.value = 'Contact details updated successfully!'
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to update profile.'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.student-profile-page {
  padding: 1.5rem;
}

.page-header {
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

.profile-container {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 2rem;
  max-width: 720px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.profile-card-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #edf2f7;
  margin-bottom: 1.5rem;
}

.avatar-img {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e2e8f0;
}

.header-info h2 {
  margin: 0 0 0.25rem 0;
  font-size: 1.3rem;
  color: #2d3748;
}

.id-text {
  margin: 0 0 0.5rem 0;
  color: #718096;
  font-size: 0.9rem;
}

.badge {
  background-color: #ebf8ff;
  color: #2b6cb0;
  padding: 0.25rem 0.6rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.alert {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.alert-success { background-color: #c6f6d5; color: #22543d; }
.alert-error { background-color: #fed7d7; color: #9b2c2c; }

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.4rem;
}

.form-group input {
  padding: 0.65rem;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.95rem;
}

.form-group input:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.15);
}

.input-disabled {
  background-color: #f7fafc;
  color: #a0aec0;
  cursor: not-allowed;
  border-color: #edf2f7 !important;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #edf2f7;
}

.btn-primary {
  background-color: #3182ce;
  color: white;
  padding: 0.65rem 1.4rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2b6cb0;
}

button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.font-mono { font-family: monospace; }
.loading-state { text-align: center; padding: 3rem; color: #a0aec0; }

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>