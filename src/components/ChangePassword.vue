<template>
  <div class="bg-slate-50 px-4 py-10 flex items-center justify-center">
    <form
      @submit.prevent="handleSubmit"
      class="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200"
    >
      <h1 class="text-xl font-semibold text-slate-900">Change password</h1>
      <p class="mt-1 text-sm text-slate-500">Enter your current password and choose a new one.</p>

      <div class="mt-6 space-y-5">
        <div>
          <label for="password" class="block text-sm font-medium text-slate-700">
            Current password
          </label>

          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="••••••••"
            :class="inputClasses('password')"
            @blur="validateField('password')"
          />

          <p v-if="errors.password" class="mt-2 text-xs text-red-600">
            {{ errors.password }}
          </p>
        </div>

        <div>
          <label for="newPassword" class="block text-sm font-medium text-slate-700">
            New password
          </label>

          <input
            id="newPassword"
            v-model="newPassword"
            type="password"
            placeholder="••••••••"
            :class="inputClasses('newPassword')"
            @blur="validateField('newPassword')"
          />

          <ul
            v-if="errors.newPassword?.length"
            class="mt-2 list-disc pl-5 text-xs text-red-600 space-y-1"
          >
            <li v-for="msg in errors.newPassword" :key="msg">
              {{ msg }}
            </li>
          </ul>

          <p v-else class="mt-2 text-xs text-slate-500">
            Must be 8+ chars with upper/lower, number, and special char.
          </p>
        </div>

        <div>
          <label for="confirmNewPassword" class="block text-sm font-medium text-slate-700">
            Confirm new password
          </label>

          <input
            id="confirmNewPassword"
            v-model="confirmNewPassword"
            type="password"
            placeholder="••••••••"
            :class="inputClasses('confirmNewPassword')"
            @blur="validateField('confirmNewPassword')"
          />

          <p v-if="errors.confirmNewPassword" class="mt-2 text-xs text-red-600">
            {{ errors.confirmNewPassword }}
          </p>
        </div>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
        >
          {{ isSubmitting ? 'Updating...' : 'Update password' }}
        </button>

        <p class="text-center text-xs text-slate-500">
          After updating, your auth token will be refreshed automatically.
        </p>
      </div>
    </form>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { z } from 'zod'
import Swal from 'sweetalert2'

import { useAuthStore } from '../stores/auth'
import { changePassword } from '../data/api/api'

export default {
  setup() {
    const router = useRouter()

    const authStore = useAuthStore()
    const { token, loggedUser } = storeToRefs(authStore)

    const password = ref('')
    const newPassword = ref('')
    const confirmNewPassword = ref('')
    const isSubmitting = ref(false)

    const errors = ref({
      password: '',
      newPassword: [],
      confirmNewPassword: '',
    })

    const passwordRules = z
      .string()
      .min(8, 'contains at least eight characters')
      .regex(/[0-9]/, 'including at least one number')
      .regex(/[a-z]/, 'includes lowercase letters')
      .regex(/[A-Z]/, 'includes uppercase letters')
      .regex(/[#?!@]/, 'include at least one special character: # ? ! @')

    const changePasswordSchema = z
      .object({
        password: z.string().min(1, 'Current password is required'),
        newPassword: passwordRules,
        confirmNewPassword: z.string().min(1, 'Please confirm your new password'),
      })
      .refine((data) => data.newPassword === data.confirmNewPassword, {
        message: 'Passwords do not match',
        path: ['confirmNewPassword'],
      })

    const inputBase =
      'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4'
    const inputOk = 'border-slate-300 focus:border-slate-400 focus:ring-slate-200'
    const inputErr = 'border-red-400 focus:border-red-500 focus:ring-red-100'

    function inputClasses(field) {
      const hasError =
        field === 'newPassword' ? errors.value.newPassword.length > 0 : !!errors.value[field]

      return `${inputBase} ${hasError ? inputErr : inputOk}`
    }

    function getFormData() {
      return {
        password: password.value,
        newPassword: newPassword.value,
        confirmNewPassword: confirmNewPassword.value,
      }
    }

    function validateAll() {
      errors.value = {
        password: '',
        newPassword: [],
        confirmNewPassword: '',
      }

      const result = changePasswordSchema.safeParse(getFormData())

      if (result.success) return true

      result.error.issues.forEach((issue) => {
        const field = issue.path[0]

        if (field === 'newPassword') {
          errors.value.newPassword.push(issue.message)
        } else if (field === 'password') {
          errors.value.password = issue.message
        } else if (field === 'confirmNewPassword') {
          errors.value.confirmNewPassword = issue.message
        }
      })

      return false
    }

    function validateField(field) {
      validateAll()
    }

    async function handleSubmit() {
      const currentToken = token.value || localStorage.getItem('userToken')

      if (!currentToken) {
        await Swal.fire({
          icon: 'warning',
          title: 'Not logged in',
          text: 'Please login first.',
        })

        router.push('/login')
        return
      }

      const isValid = validateAll()
      if (!isValid) return

      isSubmitting.value = true

      Swal.fire({
        title: 'Updating password...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      })

      try {
        const body = {
          password: password.value,
          newPassword: newPassword.value,
        }

        const res = await changePassword(body)
        const newToken = res?.data?.data?.token || res?.data?.token

        if (newToken) {
          authStore.login(loggedUser.value, newToken)
        }

        await Swal.fire({
          icon: 'success',
          title: 'Password updated',
          text: res?.data?.message || 'Your password has been changed successfully.',
          confirmButtonText: 'Done',
        })

        router.push('/')
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Something went wrong'

        await Swal.fire({
          icon: 'error',
          title: 'Update failed',
          text: message,
          confirmButtonText: 'Try again',
        })
      } finally {
        isSubmitting.value = false
      }
    }

    return {
      password,
      newPassword,
      confirmNewPassword,
      errors,
      isSubmitting,
      inputClasses,
      validateField,
      handleSubmit,
    }
  },
}
</script>

<style scoped></style>
