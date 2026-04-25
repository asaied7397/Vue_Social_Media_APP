<template>
  <img
    :src="src"
    alt="User Avatar"
    class="h-10 w-10 rounded-full object-cover cursor-pointer"
    @click="toggleDropdown"
  />
</template>

<script>
export default {
  props: {
    src: {
      required: true,
    },
  },
  methods: {
    toggleDropdown() {
      this.$emit('toggle')
    },
  },
}
</script>

<style scoped></style>
