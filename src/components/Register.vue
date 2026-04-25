<template>
  <div class="bg-slate-50 px-4 py-10 flex items-center justify-center">
    <form
      @submit.prevent="handleSubmit"
      class="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200"
    >
      <h1 class="text-xl font-semibold text-slate-900">Create account</h1>
      <p class="mt-1 text-sm text-slate-500">Fill the details below to get started.</p>

      <div class="mt-2 space-y-3">
        <div>
          <label for="name" class="block text-sm font-medium text-slate-700">Name</label>
          <input
            id="name"
            v-model="form.name"
            placeholder="e.g. Ahmed Mohamed"
            :class="inputClasses('name')"
            @blur="validateField('name')"
          />
          <p v-if="errors.name" class="mt-2 text-xs text-red-600">
            {{ errors.name }}
          </p>
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-slate-700">
            Email address
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="name@example.com"
            :class="inputClasses('email')"
            @blur="validateField('email')"
          />
          <p v-if="errors.email" class="mt-2 text-xs text-red-600">
            {{ errors.email }}
          </p>
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-slate-700"> Password </label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="••••••••"
            :class="inputClasses('password')"
            @blur="validateField('password')"
          />

          <p v-if="errors.password" class="mt-2 text-xs text-red-600">
            {{ errors.password }}
          </p>
          <p v-else class="mt-2 text-xs text-slate-500">Use at least 8 characters.</p>
        </div>

        <div>
          <label for="rePassword" class="block text-sm font-medium text-slate-700">
            Confirm password
          </label>
          <input
            id="rePassword"
            v-model="form.rePassword"
            type="password"
            placeholder="••••••••"
            :class="inputClasses('rePassword')"
            @blur="validateField('rePassword')"
          />
          <p v-if="errors.rePassword" class="mt-2 text-xs text-red-600">
            {{ errors.rePassword }}
          </p>
        </div>

        <div>
          <label for="dateOfBirth" class="block text-sm font-medium text-slate-700">
            Date of Birth
          </label>
          <input
            id="dateOfBirth"
            v-model="form.dateOfBirth"
            type="date"
            :class="inputClasses('dateOfBirth')"
            @blur="validateField('dateOfBirth')"
          />
          <p v-if="errors.dateOfBirth" class="mt-2 text-xs text-red-600">
            {{ errors.dateOfBirth }}
          </p>
        </div>

        <fieldset class="rounded-xl border border-slate-200 p-4">
          <legend class="px-2 text-sm font-medium text-slate-700">Gender</legend>

          <div class="mt-2 flex items-center gap-6">
            <label class="flex items-center gap-2 cursor-pointer select-none">
              <input
                v-model="form.gender"
                type="radio"
                value="male"
                class="h-4 w-4 accent-slate-900"
                @change="validateField('gender')"
              />
              <span class="text-sm text-slate-700">Male</span>
            </label>

            <label class="flex items-center gap-2 cursor-pointer select-none">
              <input
                v-model="form.gender"
                type="radio"
                value="female"
                class="h-4 w-4 accent-slate-900"
                @change="validateField('gender')"
              />
              <span class="text-sm text-slate-700">Female</span>
            </label>
          </div>

          <p v-if="errors.gender" class="mt-2 text-xs text-red-600">
            {{ errors.gender }}
          </p>
        </fieldset>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ isSubmitting ? 'Submitting...' : 'Submit' }}
        </button>

        <p class="text-center text-xs text-slate-500">
          By continuing, you agree to our terms and privacy policy.
        </p>
      </div>
    </form>
  </div>
</template>

<script>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { z } from 'zod'
import Swal from 'sweetalert2'

import { signUp } from '../data/api/api'

export default {
  setup() {
    const router = useRouter()
    const isSubmitting = ref(false)

    const form = reactive({
      name: '',
      email: '',
      password: '',
      rePassword: '',
      dateOfBirth: '',
      gender: '',
    })

    const errors = reactive({
      name: '',
      email: '',
      password: '',
      rePassword: '',
      dateOfBirth: '',
      gender: '',
    })

    const registerSchema = z
      .object({
        name: z.string().min(3, 'Name must be at least 3 characters'),
        email: z.string().email('Please enter a valid email'),
        password: z
          .string()
          .min(8, 'contains at least eight characters')
          .regex(/[0-9]/, 'including at least one number')
          .regex(/[a-z]/, 'includes lowercase letters')
          .regex(/[A-Z]/, 'includes uppercase letters')
          .regex(/[#?!@]/, 'include at least one special character: # ? ! @'),
        rePassword: z.string().min(1, 'Please confirm your password'),
        dateOfBirth: z
          .string()
          .min(1, 'Birthdate is required')
          .refine((date) => {
            const dob = new Date(date)
            const today = new Date()

            let age = today.getFullYear() - dob.getFullYear()

            const hasHadBirthdayThisYear =
              today.getMonth() > dob.getMonth() ||
              (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate())

            if (!hasHadBirthdayThisYear) age -= 1

            return age >= 18
          }, 'You must be at least 18 years old'),
        gender: z.enum(['male', 'female'], {
          message: 'Please select your gender',
        }),
      })
      .refine((data) => data.password === data.rePassword, {
        message: 'Passwords do not match',
        path: ['rePassword'],
      })

    const inputBase =
      'mt-2 w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4'
    const inputOk = 'border-slate-300 focus:border-slate-400 focus:ring-slate-200'
    const inputErr = 'border-red-400 focus:border-red-500 focus:ring-red-100'

    function clearErrors() {
      Object.keys(errors).forEach((key) => {
        errors[key] = ''
      })
    }

    function inputClasses(field) {
      return `${inputBase} ${errors[field] ? inputErr : inputOk}`
    }

    function validateAll() {
      clearErrors()

      const result = registerSchema.safeParse({
        name: form.name,
        email: form.email,
        password: form.password,
        rePassword: form.rePassword,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender || undefined,
      })

      if (result.success) return true

      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (!errors[field]) {
          errors[field] = issue.message
        }
      })

      return false
    }

    function validateField() {
      validateAll()
    }

    async function handleSubmit() {
      const isValid = validateAll()
      if (!isValid) return

      isSubmitting.value = true

      try {
        const payload = {
          name: form.name,
          email: form.email,
          password: form.password,
          rePassword: form.rePassword,
          dateOfBirth: form.dateOfBirth,
          gender: form.gender,
        }

        const res = await signUp(payload)

        await Swal.fire({
          icon: 'success',
          title: 'Account created!',
          text: res?.data?.message || 'You have registered successfully.',
          confirmButtonText: 'Continue',
        })

        router.push('/login')
      } catch (err) {
        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Something went wrong'

        await Swal.fire({
          icon: 'error',
          title: 'Registration failed',
          text: message,
          confirmButtonText: 'Try again',
        })
      } finally {
        isSubmitting.value = false
      }
    }

    return {
      form,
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
