import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

// Layouts
import AuthLayout from '../layouts/AuthLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
import StudentLayout from '../layouts/StudentLayout.vue'

// Auth Pages
import Login from '../pages/auth/Login.vue'
import OTP from '../pages/auth/OTP.vue'
import ChangePassword from '../pages/auth/ChangePassword.vue'

// Admin Pages
import Dashboard from '../pages/admin/Dashboard.vue'
import RegisterStudent from '../pages/admin/RegisterStudent.vue'
import Students from '../pages/admin/Students.vue'
import StudentProfile from '../pages/admin/StudentProfile.vue'
import Cards from '../pages/admin/Cards.vue'
import Reports from '../pages/admin/Reports.vue'

// Student Pages
import StudentDashboard from '../pages/student/Dashboard.vue'
import Profile from '../pages/student/Profile.vue'
import MyCard from '../pages/student/MyCard.vue'
import Settings from '../pages/student/Settings.vue'

const routes = [
    // 1. Public / Auth Routes
    {
        path: '/',
        component: AuthLayout,
        redirect: '/login',
        children: [
            {
                path: 'login',
                name: 'login',
                component: Login,
                meta: { requiresAuth: false }
            },
            {
                path: 'otp',
                name: 'otp',
                component: OTP,
                meta: { requiresAuth: false }
            },
            {
                path: 'change-password',
                name: 'changePassword',
                component: ChangePassword,
                meta: { requiresAuth: false }
            }
        ]
    },

    // 2. Admin Routes
    {
        path: '/admin',
        component: AdminLayout,
        meta: { requiresAuth: true, role: 'ADMIN' },
        children: [
            {
                path: '',
                name: 'adminDashboard',
                component: Dashboard
            },
            {
                path: 'students',
                name: 'students',
                component: Students
            },
            {
                path: 'register',
                name: 'registerStudent',
                component: RegisterStudent
            },
            {
                path: 'student/:id',
                name: 'studentProfile',
                component: StudentProfile,
                props: true
            },
            {
                path: 'cards',
                name: 'cards',
                component: Cards
            },
            {
                path: 'reports',
                name: 'reports',
                component: Reports
            }
        ]
    },

    // 3. Student Routes
    {
        path: '/student',
        component: StudentLayout,
        meta: { requiresAuth: true, role: 'STUDENT' },
        children: [
            {
                path: '',
                name: 'studentDashboard',
                component: StudentDashboard
            },
            {
                path: 'profile',
                name: 'profile',
                component: Profile
            },
            {
                path: 'card',
                name: 'myCard',
                component: MyCard
            },
            {
                path: 'settings',
                name: 'settings',
                component: Settings
            }
        ]
    },

    // 4. Catch-All Fallback Route (404/Unknown URLs)
    {
        path: '/:pathMatch(.*)*',
        redirect: '/login'
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Navigation Guard
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    // Inherit requiresAuth and role metadata from parent routes
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)
    const requiredRole = to.matched.find((record) => record.meta.role)?.meta.role

    const userHomeRoute = authStore.userRole === 'ADMIN' ? 'adminDashboard' : 'studentDashboard'

    // Case 1: Unauthenticated user accesses protected route
    if (requiresAuth && !authStore.isAuthenticated) {
        return next({ name: 'login' })
    }

    // Case 2: Authenticated user tries to access a route for a different role
    if (requiresAuth && requiredRole && authStore.userRole !== requiredRole) {
        return next({ name: userHomeRoute })
    }

    // Case 3: Already logged-in user hits guest pages (/login or /otp)
    if (!requiresAuth && authStore.isAuthenticated && (to.name === 'login' || to.name === 'otp')) {
        return next({ name: userHomeRoute })
    }

    // Case 4: Standard access
    next()
})

export default router