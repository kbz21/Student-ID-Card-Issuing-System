<template>
  <div class="admin-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="brand">
        <h2>PKI Admin</h2>
      </div>
      <nav class="nav-menu">
        <router-link to="/admin" exact class="nav-item">
          📊 Dashboard
        </router-link>
        <router-link to="/admin/students" class="nav-item">
          👥 Students
        </router-link>
        <router-link to="/admin/register" class="nav-item">
          ➕ Register Student
        </router-link>
        <router-link to="/admin/cards" class="nav-item">
          🎴 ID Cards / Certs
        </router-link>
        <router-link to="/admin/reports" class="nav-item">
          📈 Reports
        </router-link>
      </nav>
      <div class="sidebar-footer">
        <button @click="handleLogout" class="btn-logout">Logout</button>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="main-wrapper">
      <header class="topbar">
        <div class="user-info">
          <span>Welcome, <strong>{{ authStore.user?.name || 'Admin' }}</strong></span>
        </div>
      </header>

      <main class="content-body">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()

const handleLogout = () => {
  authStore.logout()
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f4f6f9;
  font-family: system-ui, -apple-system, sans-serif;
}

.sidebar {
  width: 240px;
  background-color: #1e293b;
  color: #fff;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1rem;
}

.brand h2 {
  margin: 0 0 2rem 0;
  font-size: 1.25rem;
  color: #38bdf8;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.nav-item {
  color: #94a3b8;
  text-decoration: none;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  transition: all 0.2s;
}

.nav-item:hover, .nav-item.router-link-active {
  background-color: #334155;
  color: #fff;
}

.sidebar-footer {
  padding-top: 1rem;
  border-top: 1px solid #334155;
}

.btn-logout {
  width: 100%;
  padding: 0.6rem;
  background-color: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.topbar {
  background-color: #ffffff;
  padding: 1rem 2rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
}

.content-body {
  padding: 2rem;
  flex: 1;
}
</style>
/*by kb*/
