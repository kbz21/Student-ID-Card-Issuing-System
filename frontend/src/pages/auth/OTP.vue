<template>
  <div class="otp-container">
    <div class="otp-card">
      <div class="header">
        <h2>Two-Factor Authentication</h2>
        <p>Enter the 6-digit verification code sent to your registered device/email.</p>
      </div>

      <!-- Error Alert -->
      <div v-if="authStore.error" class="error-alert">
        {{ authStore.error }}
      </div>

      <form @submit.prevent="handleVerifyOtp" class="otp-form">
        <div class="otp-inputs">
          <input
            v-for="(digit, index) in otpDigits"
            :key="index"
            :id="`otp-input-${index}`"
            v-model="otpDigits[index]"
            type="text"
            maxlength="1"
            pattern="[0-9]*"
            inputmode="numeric"
            :disabled="authStore.loading"
            @input="handleInput(index, $event)"
            @keydown="handleKeyDown(index, $event)"
            @paste="handlePaste"
          />
        </div>

        <button
          type="submit"
          class="btn-primary"
          :disabled="authStore.loading || !isOtpComplete"
        >
          <span v-if="authStore.loading">Verifying...</span>
          <span v-else>Verify Code</span>
        </button>
      </form>

      <div class="footer">
        <p>Didn't receive the code? <button type="button" class="btn-link" @click="resendOtp">Resend</button></p>
        <router-link to="/login" class="back-link">&larr; Back to Login</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const username = ref(route.query.username || '')
const otpDigits = ref(['', '', '', '', '', ''])

const isOtpComplete = computed(() => {
  return otpDigits.value.every((digit) => digit.trim() !== '')
})

onMounted(() => {
  // Focus the first input field on load
  const firstInput = document.getElementById('otp-input-0')
  if (firstInput) {
    firstInput.focus()
  }
})

const handleInput = (index, event) => {
  const val = event.target.value
  if (val && index < 5) {
    const nextInput = document.getElementById(`otp-input-${index + 1}`)
    if (nextInput) {
      nextInput.focus()
    }
  }
}

const handleKeyDown = (index, event) => {
  // Handle Backspace auto-focusing previous field
  if (event.key === 'Backspace' && !otpDigits.value[index] && index > 0) {
    const prevInput = document.getElementById(`otp-input-${index - 1}`)
    if (prevInput) {
      prevInput.focus()
    }
  }
}

const handlePaste = (event) => {
  event.preventDefault()
  const pastedData = event.clipboardData.getData('text').trim()
  if (/^\d{6}$/.test(pastedData)) {
    for (let i = 0; i < 6; i++) {
      otpDigits.value[i] = pastedData[i]
    }
    const lastInput = document.getElementById('otp-input-5')
    if (lastInput) {
      lastInput.focus()
    }
  }
}

const handleVerifyOtp = async () => {
  const otpCode = otpDigits.value.join('')
  try {
    await authStore.verifyOtp({
      username: username.value,
      code: otpCode
    })

    // Redirect user to their role-specific dashboard upon successful verification
    if (authStore.userRole === 'ADMIN') {
      router.push({ name: 'adminDashboard' })
    } else {
      router.push({ name: 'studentDashboard' })
    }
  } catch (err) {
    console.error('OTP Verification Error:', err)
  }
}

const resendOtp = () => {
  // Clear inputs and alert user
  otpDigits.value = ['', '', '', '', '', '']
  alert('A new OTP has been requested.')
}
</script>

<style scoped>
.otp-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  padding: 1rem;
}

.otp-card {
  width: 100%;
  max-width: 420px;
  padding: 2.5rem;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.header h2 {
  margin: 0 0 0.5rem 0;
  color: #1a202c;
  font-size: 1.5rem;
}

.header p {
  margin: 0 0 1.5rem 0;
  color: #718096;
  font-size: 0.875rem;
  line-height: 1.4;
}

.error-alert {
  background-color: #fed7d7;
  color: #c53030;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
}

.otp-inputs {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 1.5rem;
}

.otp-inputs input {
  width: 48px;
  height: 52px;
  text-align: center;
  font-size: 1.25rem;
  font-weight: 600;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  box-sizing: border-box;
}

.otp-inputs input:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.15);
}

.btn-primary {
  width: 100%;
  padding: 0.75rem;
  background-color: #3182ce;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2b6cb0;
}

.btn-primary:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.footer {
  margin-top: 1.5rem;
  font-size: 0.875rem;
  color: #718096;
}

.btn-link {
  background: none;
  border: none;
  color: #3182ce;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  font-size: inherit;
}

.btn-link:hover {
  text-decoration: underline;
}

.back-link {
  display: inline-block;
  margin-top: 1rem;
  color: #4a5568;
  text-decoration: none;
}

.back-link:hover {
  color: #1a202c;
}
</style>