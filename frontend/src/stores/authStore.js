import { defineStore } from 'pinia'
import apiClient from '@/api/axios'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('pki_user')) || null,
        token: localStorage.getItem('pki_token') || null,
        isAuthenticated: !!localStorage.getItem('pki_token')
    }),

    getters: {
        userRole: (state) => state.user?.role || 'GUEST'
    },

    actions: {
        async login(credentials) {
            try {
                // Mock Auth Logic
                let mockUser = { id: 1, name: 'Kibrom Zewdu', role: 'STUDENT' }

                if (credentials.username.includes('admin')) {
                    mockUser = { id: 99, name: 'Admin User', role: 'ADMIN' }
                }

                const mockToken = 'mock-jwt-token-123456'

                this.user = mockUser
                this.token = mockToken
                this.isAuthenticated = true

                localStorage.setItem('pki_user', JSON.stringify(mockUser))
                localStorage.setItem('pki_token', mockToken)

                return { success: true, role: mockUser.role }
            } catch (error) {
                console.error('Login failed:', error)
                return { success: false, error: 'Invalid credentials' }
            }
        },

        logout() {
            this.user = null
            this.token = null
            this.isAuthenticated = false
            localStorage.removeItem('pki_user')
            localStorage.removeItem('pki_token')
            window.location.href = '/login'
        }
    }
})