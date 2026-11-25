<template>
  <div class="student-layout">
    <!-- Top Navigation Bar -->
    <header class="student-navbar">
      <div class="logo">
        🎓 Student Portal
      </div>
      <nav class="nav-links">
        <router-link to="/student" exact class="link">Dashboard</router-link>
        <router-link to="/student/card" class="link">My ID Card</router-link>
        <router-link to="/student/profile" class="link">Profile</router-link>
        <router-link to="/student/settings" class="link">Settings</router-link>
      </nav>
      <div class="user-action">
        <button @click="authStore.logout()" class="btn-logout-sm">Logout</button>
      </div>
    </header>

    <!-- Page Body -->
    <main class="student-container">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
</script>

<style scoped>
.student-layout {
  min-height: 100vh;
  background-color: #f8fafc;
  font-family: system-ui, -apple-system, sans-serif;
}

.student-navbar {
  background-color: #0f172a;
  color: #fff;
  padding: 0.8rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-weight: bold;
  font-size: 1.1rem;
}

.nav-links {
  display: flex;
  gap: 1.5rem;
}

.link {
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.95rem;
}

.link:hover, .link.router-link-active {
  color: #38bdf8;
  font-weight: 600;
}

.btn-logout-sm {
  background: transparent;
  border: 1px solid #475569;
  color: #cbd5e1;
  padding: 0.4rem 0.8rem;
  border-radius: 4px;
  cursor: pointer;
}

.btn-logout-sm:hover {
  background-color: #ef4444;
  border-color: #ef4444;
  color: #fff;
}

.student-container {
  max-width: 1100px;
  margin: 2rem auto;
  padding: 0 1rem;
}
</style>