<template>
  <div class="relative inline-block text-left" ref="dropdownRef">
    <div @click.stop="toggleDropdown">
      <slot name="trigger"></slot>
    </div>

    <div
      v-if="isOpen"
      class="absolute right-0 z-50 mt-2 w-56 rounded-xl bg-white shadow-lg ring-1 ring-slate-200"
      @click.stop
    >
      <div class="py-1">
        <slot></slot>
        <slot name="menu"></slot>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue'

export default {
  setup() {
    const isOpen = ref(false)
    const dropdownRef = ref(null)

    const toggleDropdown = () => {
      isOpen.value = !isOpen.value
    }

    const closeDropdown = (e) => {
      if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
        isOpen.value = false
      }
    }

    onMounted(() => {
      document.addEventListener('click', closeDropdown)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', closeDropdown)
    })

    return {
      isOpen,
      dropdownRef,
      toggleDropdown,
    }
  },
}
</script>
