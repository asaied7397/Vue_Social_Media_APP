<template>
  <div class="bg-slate-50 px-4 py-10 min-h-100vh flex items-center justify-center">
    <form
      @submit.prevent="handleSubmit"
      class="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200"
    >
      <h1 class="text-xl font-semibold text-slate-900">Sign in</h1>
      <p class="mt-1 text-sm text-slate-500">Enter your credentials to access your account.</p>

      <div class="mt-6 space-y-5">
        <div>
          <label for="email" class="block text-sm font-medium text-slate-700">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            v-model="email"
            :class="inputClasses('email')"
            @blur="validateField('email')"
          />
          <p v-if="errors.email" class="mt-2 text-xs text-red-600">{{ errors.email }}</p>
        </div>

        <div>
          <div class="flex items-center justify-between">
            <label for="password" class="block text-sm font-medium text-slate-700">Password</label>
            <router-link
              to="/forgot-password"
              class="text-xs font-medium text-slate-600 hover:text-slate-900"
              >Forgot password?</router-link
            >
          </div>

          <input
            id="password"
            type="password"
            placeholder="••••••••"
            v-model="password"
            :class="inputClasses('password')"
            @blur="validateField('password')"
          />
          <p v-if="errors.password" class="mt-2 text-xs text-red-600">{{ errors.password }}</p>
        </div>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="w-full rounded-xl cursor-pointer bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
        >
          {{ isSubmitting ? 'Signing in...' : 'Sign in' }}
        </button>

        <p class="text-center text-xs text-slate-500">
          Don't have an account?
          <router-link
            to="/register"
            class="font-semibold cursor-pointer text-slate-900 hover:underline"
            >Create one</router-link
          >
        </p>
      </div>
    </form>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import { logIn } from '../data/api/api'
import { z } from 'zod'
import { useAuthStore } from '../stores/auth'

export default {
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const email = ref('')
    const password = ref('')
    const errors = ref({})
    const isSubmitting = ref(false)

    const loginSchema = z.object({
      email: z.string().min(1, 'Email is required').email('Please enter a valid email'),
      password: z.string().min(1, 'Password is required'),
    })

    const validateField = (field) => {
      try {
        loginSchema
          .pick({ [field]: true })
          .parse({ [field]: field === 'email' ? email.value : password.value })
        errors.value[field] = null
      } catch (err) {
        errors.value[field] = err.errors[0].message
      }
    }

    const inputClasses = (field) => {
      return `mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 ${errors.value[field] ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-slate-300 focus:border-slate-400 focus:ring-slate-200'}`
    }

    const handleSubmit = async () => {
      isSubmitting.value = true
      try {
        Swal.fire({
          title: 'Signing you in...',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        })

        const res = await logIn({ email: email.value, password: password.value })

        await Swal.fire({
          icon: 'success',
          title: 'Welcome back!',
          text: res?.data?.message || 'Logged in successfully.',
          confirmButtonText: 'Continue',
        })

        // console.log('Login response:', res)

        authStore.login(res.data.data.user, res.data.data.token)
        router.push('/')
      } catch (err) {
        const message = err?.response?.data?.message || err?.message || 'Something went wrong'
        await Swal.fire({
          icon: 'error',
          title: 'Login failed',
          text: message,
          confirmButtonText: 'Try again',
        })
      } finally {
        isSubmitting.value = false
      }
    }

    return {
      email,
      password,
      errors,
      isSubmitting,
      handleSubmit,
      validateField,
      inputClasses,
    }
  },
}
</script>

<style scoped></style>
