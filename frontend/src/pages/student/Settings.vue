<template>
  <div class="settings-page">
    <header class="page-header">
      <div>
        <h1>Account Settings</h1>
        <p class="subtitle">Manage your account preferences and notification settings</p>
      </div>
    </header>

    <div class="settings-container">
      <!-- Success / Error Feedback Alerts -->
      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <!-- Security Quick Action Card -->
      <section class="settings-card">
        <h3>Security & Credentials</h3>
        <p class="card-desc">Keep your account secure by regularly updating your credentials.</p>
        <div class="setting-item flex-between">
          <div>
            <strong>Password</strong>
            <p class="subtext">Update your account password for security compliance.</p>
          </div>
          <router-link to="/change-password" class="btn-secondary">
            Change Password
          </router-link>
        </div>
      </section>

      <!-- Preferences Form -->
      <form @submit.prevent="savePreferences" class="settings-card">
        <h3>Notification Preferences</h3>

        <div class="setting-item checkbox-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="settings.emailOnIssuance" />
            <div>
              <strong>ID Card Issuance Alerts</strong>
              <p class="subtext">Receive an email notification when your digital ID card is issued or re-issued.</p>
            </div>
          </label>
        </div>

        <div class="setting-item checkbox-group">
          <label class="checkbox-label">
            <input type="checkbox" v-model="settings.emailOnRevocation" />
            <div>
              <strong>Security & Revocation Alerts</strong>
              <p class="subtext">Get immediate alerts if your certificate status is updated or revoked.</p>
            </div>
          </label>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary" :disabled="saving">
            <span v-if="saving">Saving...</span>
            <span v-else>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import apiClient from '@/api/axios'

const saving = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const settings = reactive({
  emailOnIssuance: true,
  emailOnRevocation: true
})

const fetchSettings = async () => {
  try {
    const response = await apiClient.get('/student/settings')
    if (response.data) {
      settings.emailOnIssuance = response.data.emailOnIssuance ?? true
      settings.emailOnRevocation = response.data.emailOnRevocation ?? true
    }
  } catch (err) {
    console.error('Failed to load student settings:', err)
  }
}

const savePreferences = async () => {
  saving.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    await apiClient.put('/student/settings', settings)
    successMessage.value = 'Settings saved successfully!'
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to update settings.'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchSettings()
})
</script>

<style scoped>
.settings-page {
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

.settings-container {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.settings-card {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.settings-card h3 {
  margin-top: 0;
  margin-bottom: 0.25rem;
  font-size: 1.1rem;
  color: #2d3748;
}

.card-desc {
  color: #718096;
  font-size: 0.85rem;
  margin-top: 0;
  margin-bottom: 1.25rem;
}

.setting-item {
  padding: 1rem 0;
  border-top: 1px solid #edf2f7;
}

.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.subtext {
  margin: 0.25rem 0 0 0;
  font-size: 0.8rem;
  color: #718096;
}

.checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  margin-top: 0.25rem;
  width: 1rem;
  height: 1rem;
  accent-color: #3182ce;
}

.form-actions {
  margin-top: 1.25rem;
  display: flex;
  justify-content: flex-end;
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
  padding: 0.5rem 1rem;
  border-radius: 6px;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.alert {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
}

.alert-success { background-color: #c6f6d5; color: #22543d; }
.alert-error { background-color: #fed7d7; color: #9b2c2c; }

button:disabled { opacity: 0.65; cursor: not-allowed; }
</style>