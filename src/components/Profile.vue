<template>
  <div v-if="!loggedUser" class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-3xl rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
      <h1 class="text-xl font-semibold text-slate-900">Profile</h1>
      <p class="mt-2 text-sm text-slate-500">You are not logged in or user data is missing.</p>

      <div class="mt-6 flex flex-col sm:flex-row gap-3">
        <router-link
          to="/login"
          class="inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
        >
          Sign in
        </router-link>

        <router-link
          to="/register"
          class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
        >
          Create account
        </router-link>
      </div>
    </div>
  </div>

  <div v-else class="bg-slate-50 px-4 py-10">
    <div class="mx-auto max-w-6xl space-y-6">
      <div class="rounded-2xl bg-white p-6 sm:p-10 shadow-lg ring-1 ring-slate-200">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div class="flex items-center gap-4">
            <div
              class="h-16 w-16 rounded-2xl ring-1 ring-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center"
            >
              <img
                :src="displayPhoto"
                :alt="displayName"
                class="h-16 w-16 object-cover cursor-pointer"
                @error="handleImageError"
              />
            </div>

            <div class="min-w-0">
              <h1 class="text-2xl sm:text-3xl font-semibold text-slate-900 truncate">
                {{ displayName }}
              </h1>

              <p class="mt-1 text-sm text-slate-500 truncate">
                {{ displayEmail }}
              </p>

              <div class="mt-3 flex flex-wrap gap-2">
                <span
                  class="inline-flex items-center rounded-xl bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                >
                  Logged in
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row gap-3">
            <input
              ref="fileRef"
              type="file"
              accept="image/*"
              class="hidden"
              @change="onChangePhoto"
            />

            <button
              type="button"
              @click="onPickPhoto"
              :disabled="uploading"
              class="inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
            >
              {{ uploading ? 'Uploading...' : 'Change Photo' }}
            </button>

            <router-link
              to="/change-password"
              class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
            >
              Change Password
            </router-link>

            <button
              type="button"
              @click="handleLogout"
              class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="lg:col-span-1 space-y-4">
          <div class="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
            <p class="text-sm font-semibold text-slate-900">
              <router-link to="/bookmarks">Bookmarks</router-link>
            </p>
            <p class="mt-2 text-3xl font-semibold text-slate-900">
              {{ profile?.bookmarksCount ?? 0 }}
            </p>
          </div>

          <div class="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
            <p class="text-sm font-semibold text-slate-900">
              <router-link to="/followers">Followers</router-link>
            </p>
            <p class="mt-2 text-3xl font-semibold text-slate-900">
              {{ profile?.followersCount ?? 0 }}
            </p>
          </div>

          <div class="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
            <p class="text-sm font-semibold text-slate-900">
              <router-link to="/following">Following</router-link>
            </p>
            <p class="mt-2 text-3xl font-semibold text-slate-900">
              {{ profile?.followingCount ?? 0 }}
            </p>
          </div>

          <div class="rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
            <h2 class="text-sm font-semibold text-slate-900">Account details</h2>

            <div class="mt-4">
              <div class="rounded-xl mt-4 border border-slate-200 bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Name</p>
                <p class="mt-1 text-sm font-semibold text-slate-900">
                  {{ loggedUser?.name ?? 'User' }}
                </p>
              </div>

              <div class="rounded-xl mt-4 border border-slate-200 bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Email</p>
                <p class="mt-1 text-sm font-semibold text-slate-900">
                  {{ loggedUser?.email ?? 'user@example.com' }}
                </p>
              </div>

              <div class="rounded-xl mt-4 border border-slate-200 bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Date of Birth</p>
                <p class="mt-1 text-sm font-semibold text-slate-900 break-all">
                  {{ displayDob ? new Date(displayDob).toLocaleDateString() : '—' }}
                </p>
              </div>

              <div class="rounded-xl mt-4 border border-slate-200 bg-slate-50 p-4">
                <p class="text-xs text-slate-500">Status</p>
                <p class="mt-1 text-sm font-semibold text-slate-900">Logged in</p>
              </div>
            </div>

            <div class="mt-6 flex flex-col sm:flex-row gap-3">
              <router-link
                to="/feed"
                class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
              >
                Go to Feed
              </router-link>

              <router-link
                to="/"
                class="inline-flex justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99]"
              >
                Back to Home
              </router-link>
            </div>
          </div>
        </div>

        <div class="lg:col-span-2 rounded-2xl bg-white p-6 sm:p-8 shadow-lg ring-1 ring-slate-200">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-sm font-semibold text-slate-900">Suggestions for you</h2>
              <p class="mt-1 text-sm text-slate-500">People you may want to follow.</p>
            </div>

            <span v-if="suggFetching" class="text-xs font-medium text-slate-500">
              Updating...
            </span>
          </div>

          <div class="mt-5 space-y-3">
            <template v-if="suggLoading">
              <div
                v-for="i in 5"
                :key="i"
                class="rounded-2xl border border-slate-200 bg-slate-50 p-4 animate-pulse"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="h-11 w-11 rounded-2xl bg-slate-200"></div>
                    <div>
                      <div class="h-3 w-32 bg-slate-200 rounded"></div>
                      <div class="mt-2 h-3 w-20 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                  <div class="h-9 w-24 bg-slate-200 rounded-xl"></div>
                </div>
              </div>
            </template>

            <div v-else-if="suggError" class="rounded-xl border border-red-200 bg-red-50 p-4">
              <p class="text-sm text-red-700">Failed to load suggestions.</p>
            </div>

            <template v-else-if="suggestions.length">
              <div
                v-for="u in suggestions"
                :key="u?._id || u?.id"
                class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div
                    class="h-11 w-11 rounded-2xl overflow-hidden ring-1 ring-slate-200 bg-slate-100 shrink-0"
                  >
                    <img
                      :src="u?.photo || placeHolderImage"
                      alt="user"
                      class="h-full w-full object-cover"
                      @error="handleImageError"
                    />
                  </div>

                  <div class="min-w-0">
                    <router-link :to="`/users/${u?._id || u?.id}`">
                      <p class="text-sm font-semibold text-slate-900 truncate">
                        {{ u?.name || 'Unknown' }}
                      </p>
                      <p class="text-xs text-slate-500 truncate">
                        {{ u?.username ? `@${u.username}` : '' }}
                      </p>
                    </router-link>
                  </div>
                </div>

                <button
                  type="button"
                  :disabled="followBusy"
                  @click="onToggleFollow(u?._id || u?.id)"
                  :class="[
                    'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-slate-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed',
                    u?.isFollowing
                      ? 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                      : 'bg-slate-900 text-white hover:bg-slate-800',
                  ]"
                >
                  {{ followBusy ? 'Working...' : u?.isFollowing ? 'Following' : 'Follow' }}
                </button>
              </div>
            </template>

            <div v-else class="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p class="text-sm text-slate-600">No suggestions right now.</p>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-between">
            <button
              type="button"
              @click="page = Math.max(1, page - 1)"
              :disabled="page === 1"
              class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <span class="text-sm text-slate-600">Page {{ page }}</span>

            <button
              type="button"
              @click="page++"
              :disabled="!hasNext"
              class="inline-flex justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation, useQuery, useQueryClient } from 'vue-query'
import { storeToRefs } from 'pinia'
import Swal from 'sweetalert2'

import { useAuthStore } from '../stores/auth'
import {
  uploadProfilephoto,
  getFollowSuggestions,
  toggleFollow,
  getMyProfile,
} from '../data/api/api'

export default {
  setup() {
    const router = useRouter()
    const queryClient = useQueryClient()

    const authStore = useAuthStore()
    const { loggedUser, token, isLoggedIn } = storeToRefs(authStore)

    const fileRef = ref(null)
    const page = ref(1)
    const limit = 10

    const placeHolderImage =
      'https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png'

    const userId = computed(() => loggedUser.value?._id || loggedUser.value?.id)

    const {
      data: profileRes,
      isLoading: profileLoading,
      isFetching: profileFetching,
      isError: profileError,
    } = useQuery(
      ['profile', userId],
      async () => {
        const res = await getMyProfile()
        console.log('Profile response:', res)
        return res?.data
      },
      {
        enabled: computed(() => !!token.value || !!localStorage.getItem('userToken')),
        keepPreviousData: true,
      },
    )

    const profile = computed(() => {
      const d = profileRes.value
      return (
        d?.data?.data?.user ||
        d?.data?.data?.profile ||
        d?.data?.user ||
        d?.data?.profile ||
        d?.user ||
        d?.profile ||
        d?.data ||
        null
      )
    })

    const displayName = computed(() => profile.value?.name || 'User')
    const displayEmail = computed(() => profile.value?.email || '—')
    const displayPhoto = computed(() => profile.value?.photo || placeHolderImage)
    const displayDob = computed(() => profile.value?.dateOfBirth)

    const handleLogout = async () => {
      const result = await Swal.fire({
        icon: 'warning',
        title: 'Logout?',
        text: 'Are you sure you want to logout?',
        showCancelButton: true,
        confirmButtonText: 'Yes, logout',
        cancelButtonText: 'Cancel',
      })

      if (!result.isConfirmed) return

      authStore.logout()
      router.push('/login')
    }

    const {
      data: suggRes,
      isLoading: suggLoading,
      isFetching: suggFetching,
      isError: suggError,
    } = useQuery(
      ['suggestions', page],
      async () => {
        const res = await getFollowSuggestions({
          page: page.value,
          limit,
        })

        return res?.data
      },
      {
        enabled: computed(() => !!profile.value),
        keepPreviousData: true,
      },
    )

    const suggestions = computed(() => {
      const d = suggRes.value?.data || suggRes.value
      return d?.users || d?.suggestions || d?.data?.users || d?.data || []
    })

    const hasNext = computed(() => suggestions.value.length >= limit)

    const { mutate: uploadMutate, isLoading: uploading } = useMutation(
      (file) => uploadProfilephoto(file),
      {
        onSuccess: async (res) => {
          const newToken = res?.data?.token || res?.data?.data?.token
          const updatedUser = res?.data?.data?.user || res?.data?.user

          if (updatedUser) {
            authStore.login(updatedUser, newToken || token.value)
          }

          await Swal.fire({
            icon: 'success',
            title: 'Photo updated',
            showConfirmButton: false,
            timer: 1100,
          })

          queryClient.invalidateQueries(['profile', userId.value])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Upload failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    const { mutate: toggleFollowMutate, isLoading: followBusy } = useMutation(
      (id) => toggleFollow(id),
      {
        onSuccess: () => {
          queryClient.invalidateQueries(['suggestions', page.value])
          queryClient.invalidateQueries(['profile', userId.value])
        },

        onError: async (e) => {
          await Swal.fire({
            icon: 'error',
            title: 'Follow failed',
            text: e?.response?.data?.message || e?.message || 'Try again.',
          })
        },
      },
    )

    const onPickPhoto = () => {
      fileRef.value?.click()
    }

    const onChangePhoto = (e) => {
      const file = e.target.files?.[0]
      if (!file) return

      if (!file.type.startsWith('image/')) {
        Swal.fire({ icon: 'info', title: 'Please pick an image file' })
        e.target.value = ''
        return
      }

      if (file.size > 4 * 1024 * 1024) {
        Swal.fire({ icon: 'info', title: 'Max image size is 4MB' })
        e.target.value = ''
        return
      }

      uploadMutate(file)
    }

    const onToggleFollow = (id) => {
      if (!id) return
      toggleFollowMutate(id)
    }

    const handleImageError = (e) => {
      e.target.src = placeHolderImage
    }

    return {
      loggedUser,
      isLoggedIn,
      profile,
      profileLoading,
      profileFetching,
      profileError,
      fileRef,
      page,
      placeHolderImage,
      displayName,
      displayEmail,
      displayPhoto,
      displayDob,
      suggestions,
      hasNext,
      suggLoading,
      suggFetching,
      suggError,
      uploading,
      followBusy,
      handleLogout,
      onPickPhoto,
      onChangePhoto,
      onToggleFollow,
      handleImageError,
    }
  },
}
</script>

<style scoped></style>
