<template>
  <div class="register-student-page">
    <header class="page-header">
      <div>
        <h1>Register New Student</h1>
        <p class="subtitle">Fill out the information below to add a student to the system</p>
      </div>
      <router-link to="/admin/students" class="btn-secondary">
        &larr; Back to Students
      </router-link>
    </header>

    <div class="form-container">
      <!-- Success/Error Feedback Alerts -->
      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleRegister" class="registration-form">
        <div class="form-grid">
          <!-- First Name -->
          <div class="form-group">
            <label for="firstName">First Name *</label>
            <input
              id="firstName"
              v-model="form.firstName"
              type="text"
              required
              placeholder="e.g. John"
              :disabled="loading"
            />
          </div>

          <!-- Last Name -->
          <div class="form-group">
            <label for="lastName">Last Name *</label>
            <input
              id="lastName"
              v-model="form.lastName"
              type="text"
              required
              placeholder="e.g. Doe"
              :disabled="loading"
            />
          </div>

          <!-- Student ID Number -->
          <div class="form-group">
            <label for="studentId">Student ID Number *</label>
            <input
              id="studentId"
              v-model="form.studentId"
              type="text"
              required
              placeholder="e.g. ETS001/16"
              :disabled="loading"
            />
          </div>

          <!-- Email -->
          <div class="form-group">
            <label for="email">Email Address *</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              placeholder="e.g. student@univ.edu.et"
              :disabled="loading"
            />
          </div>

          <!-- Department -->
          <div class="form-group">
            <label for="department">Department *</label>
            <select id="department" v-model="form.department" required :disabled="loading">
              <option value="" disabled>Select Department</option>
              <option value="CS">Computer Science</option>
              <option value="SE">Software Engineering</option>
              <option value="IT">Information Technology</option>
              <option value="ECE">Electrical & Computer Engineering</option>
            </select>
          </div>

          <!-- Academic Year -->
          <div class="form-group">
            <label for="academicYear">Academic Year *</label>
            <select id="academicYear" v-model="form.academicYear" required :disabled="loading">
              <option value="" disabled>Select Year</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
              <option value="5">Year 5</option>
            </select>
          </div>

          <!-- Phone Number -->
          <div class="form-group">
            <label for="phone">Phone Number</label>
            <input
              id="phone"
              v-model="form.phone"
              type="tel"
              placeholder="e.g. +251 911 234 567"
              :disabled="loading"
            />
          </div>

          <!-- Profile Photo Upload -->
          <div class="form-group full-width">
            <label for="photo">Profile Photo</label>
            <input
              id="photo"
              type="file"
              accept="image/*"
              @change="handleFileUpload"
              :disabled="loading"
            />
            <p class="file-hint">Upload a formal passport-sized photograph (JPG, PNG)</p>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" @click="resetForm" class="btn-secondary" :disabled="loading">
            Reset
          </button>
          <button type="submit" class="btn-primary" :disabled="loading">
            <span v-if="loading">Submitting...</span>
            <span v-else>Register Student</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import apiClient from '@/api/axios'

const router = useRouter()

const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const selectedFile = ref(null)

const form = reactive({
  firstName: '',
  lastName: '',
  studentId: '',
  email: '',
  department: '',
  academicYear: '',
  phone: ''
})

const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
  }
}

const resetForm = () => {
  form.firstName = ''
  form.lastName = ''
  form.studentId = ''
  form.email = ''
  form.department = ''
  form.academicYear = ''
  form.phone = ''
  selectedFile.value = null
  successMessage.value = ''
  errorMessage.value = ''
}

const handleRegister = async () => {
  loading.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    const formData = new FormData()
    formData.append('student', new Blob([JSON.stringify(form)], { type: 'application/json' }))

    if (selectedFile.value) {
      formData.append('photo', selectedFile.value)
    }

    await apiClient.post('/admin/students', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    successMessage.value = 'Student registered successfully!'
    setTimeout(() => {
      router.push('/admin/students')
    }, 1500)
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Failed to register student. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-student-page {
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

.form-container {
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  max-width: 800px;
}

.alert {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.alert-success {
  background-color: #c6f6d5;
  color: #22543d;
}

.alert-error {
  background-color: #fed7d7;
  color: #9b2c2c;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width {
  grid-column: span 2;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.4rem;
}

.form-group input,
.form-group select {
  padding: 0.65rem;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 0.95rem;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.15);
}

.file-hint {
  font-size: 0.8rem;
  color: #a0aec0;
  margin: 0.3rem 0 0 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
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

.btn-secondary {
  background-color: #edf2f7;
  color: #4a5568;
  padding: 0.65rem 1.4rem;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  cursor: pointer;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #e2e8f0;
}

button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .form-group.full-width {
    grid-column: span 1;
  }
}
</style>