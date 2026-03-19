<template>
  <transition name="scene-fade">
    <div
      v-if="visible"
      class="scene-transition"
    />
  </transition>
</template>

<script setup>
defineProps({
  visible: { type: Boolean, default: false },
})
</script>

<style scoped>
.scene-transition {
  position: fixed;
  inset: 0;
  z-index: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at center, rgba(6, 18, 36, 0.25), rgba(3, 8, 18, 0.65));
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.18em;
  font-size: 12px;
  text-transform: uppercase;
  backdrop-filter: blur(4px);
}

.scene-fade-enter-active,
.scene-fade-leave-active {
  transition: opacity 0.35s ease;
}

.scene-fade-enter-from,
.scene-fade-leave-to {
  opacity: 0;
}

</style>
