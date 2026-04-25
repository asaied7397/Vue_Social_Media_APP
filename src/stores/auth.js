import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const loggedUser = ref(JSON.parse(localStorage.getItem('loggedUser')) || null)
  const token = ref(localStorage.getItem('userToken') || null)

  const isLoggedIn = computed(() => !!token.value)

  function login(userData, userToken) {
    loggedUser.value = userData
    token.value = userToken

    localStorage.setItem('userToken', userToken)
    localStorage.setItem('loggedUser', JSON.stringify(userData))
  }

  function logout() {
    loggedUser.value = null
    token.value = null

    localStorage.removeItem('userToken')
    localStorage.removeItem('loggedUser')
  }

  return {
    loggedUser,
    token,
    isLoggedIn,
    login,
    logout,
  }
})
