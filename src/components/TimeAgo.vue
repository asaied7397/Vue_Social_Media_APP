<template>
  <span>{{ label }}</span>
</template>

<script>
import { ref, watchEffect } from 'vue'
import dayjs from 'dayjs'
import { formatFbTime } from '../helpers/FormatFBTime'

export default {
  props: {
    createdAt: {
      type: String,
      required: true,
    },
  },
  setup(props) {
    const label = ref(formatFbTime(props.createdAt))

    watchEffect(() => {
      const tick = () => {
        label.value = formatFbTime(props.createdAt)
      }
      tick()

      const d = dayjs()
      const secondsOld = d.diff(dayjs(props.createdAt), 'second')

      const intervalMs =
        secondsOld < 60
          ? 10000
          : secondsOld < 3600
            ? 60000
            : secondsOld < 86400
              ? 3600000
              : 86400000

      const id = setInterval(tick, intervalMs)

      return () => clearInterval(id)
    })

    return {
      label,
    }
  },
}
</script>

<style scoped>
/* Add custom styles if needed */
</style>
