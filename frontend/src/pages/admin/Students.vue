<template>
  <div class="students-page">
    <div class="header-action">
      <h1>Student Registry</h1>
      <router-link to="/admin/register" class="btn-add">+ Register Student</router-link>
    </div>

    <!-- Data Table -->
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Year</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="student in students" :key="student.id">
            <td><strong>{{ student.studentId }}</strong></td>
            <td>{{ student.fullName }}</td>
            <td>{{ student.email }}</td>
            <td>{{ student.department }}</td>
            <td>{{ student.year }}</td>
            <td>
              <span :class="['badge', student.status.toLowerCase()]">
                {{ student.status }}
              </span>
            </td>
            <td>
              <router-link :to="`/admin/student/${student.id}`" class="link-view">
                View Profile
              </router-link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiClient from '@/api/axios'

const students = ref([])

onMounted(async () => {
  try {
    const response = await apiClient.get('/admin/students')
    students.value = response.data
  } catch (err) {
    console.error('Failed to load students:', err)
  }
})
</script>

<style scoped>
.header-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.btn-add {
  background-color: #10b981;
  color: white;
  padding: 0.6rem 1.2rem;
  text-decoration: none;
  border-radius: 6px;
  font-weight: bold;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.data-table th, .data-table td {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.data-table th {
  background-color: #f8fafc;
  color: #475569;
  font-size: 0.85rem;
  text-transform: uppercase;
}

.badge {
  padding: 0.25rem 0.6rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
}

.badge.issued { background-color: #d1fae5; color: #065f46; }
.badge.pending { background-color: #fef3c7; color: #92400e; }
.badge.revoked { background-color: #fee2e2; color: #991b1b; }

.link-view {
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}
</style>