<template>
  <div class="change-password-page">
    <div class="form-card">
      <div class="card-header">
        <h2>Change Password</h2>
        <p>Ensure your new password contains at least 8 characters</p>
      </div>

      <!-- Feedback Alerts -->
      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleChangePassword">
        <!-- Current Password -->
        <div class="form-group">
          <label for="currentPassword">Current Password *</label>
          <input
            id="currentPassword"
            v-model="form.currentPassword"
            type="password"
            required
            placeholder="••••••••"
            :disabled="loading"
          />
        </div>

        <!-- New Password -->
        <div class="form-group">
          <label for="newPassword">New Password *</label>
          <input
            id="newPassword"
            v-model="form.newPassword"
            type="password"
            required
            minlength="8"
            placeholder="••••••••"
            :disabled="loading"
          />
        </div>

        <!-- Confirm New Password -->
        <div class="form-group">
          <label for="confirmPassword">Confirm New Password *</label>
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            type="password"
            required
            placeholder="••••••••"
            :disabled="loading"
          />
        </div>

        <div class="form-actions">
          <button type="button" class="btn-secondary" @click="$router.back()">
            Cancel
          </button>
          <button type="submit" class="btn-primary" :disabled="loading">
            <span v-if="loading">Updating...</span>
            <span v-else>Update Password</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import apiClient from '@/api/axios'

const router = useRouter()
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const handleChangePassword = async () => {
  successMessage.value = ''
  errorMessage.value = ''

  if (form.newPassword !== form.confirmPassword) {
    errorMessage.value = 'New password and confirmation do not match.'
    return
  }

  loading.value = true
  try {
    await apiClient.post('/auth/change-password', {
      currentPassword: form.currentPassword,
      newPassword: form.newPassword
    })

    successMessage.value = 'Password updated successfully! Redirecting...'
    setTimeout(() => {
      router.back()
    }, 1500)
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to update password.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.change-password-page {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem 1rem;
}

.form-card {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 2rem;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.card-header {
  margin-bottom: 1.5rem;
}

.card-header h2 {
  margin: 0 0 0.35rem 0;
  font-size: 1.4rem;
  color: #1a202c;
}

.card-header p {
  margin: 0;
  font-size: 0.85rem;
  color: #718096;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 1.25rem;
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

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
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

.alert {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  font-size: 0.85rem;
  margin-bottom: 1.25rem;
}

.alert-success { background-color: #c6f6d5; color: #22543d; }
.alert-error { background-color: #fed7d7; color: #9b2c2c; }

button:disabled { opacity: 0.65; cursor: not-allowed; }
</style>