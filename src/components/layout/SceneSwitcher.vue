<template>
  <div class="scene-switch">
    <span
      v-for="room in rooms"
      v-show="currentRoom !== room.id"
      :key="room.id"
      class="button"
      :class="{ active: currentRoom === room.id }"
      @click="handleSwitch(room.id)"
    >
      <b class="text">{{ room.name }}</b>
      <i class="icon" />
    </span>
  </div>
</template>

<script setup>
import { appUiConfig } from '@/config/appConfig'

const switcherTop = appUiConfig.sceneSwitcher.positionTop
const switcherGap = `${appUiConfig.sceneSwitcher.gap}px`

defineProps({
  rooms: {
    type: Array,
    required: true,
  },
  currentRoom: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['switch-room'])

const handleSwitch = (roomId) => {
  emit('switch-room', roomId)
}
</script>

<style scoped>
.scene-switch {
  position: fixed;
  right: 24px;
  top: v-bind(switcherTop);
  z-index: 120;
  display: flex;
  flex-direction: column;
  gap: v-bind(switcherGap);
  animation: slideInRight 0.7s ease-out;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(40px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.button {
  background: rgba(0, 0, 0, 0.25);
  border-radius: 16px;
  display: flex;
  align-items: center;
  padding: 12px 0 12px 20px;
  -webkit-backdrop-filter: blur(8px);
  -moz-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  cursor: pointer;
  transition: all 0.25s ease-out;
  border: 1px groove rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}

.button:hover {
  background: rgba(0, 0, 0, 0.18);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
  transform: translateX(-4px);
}

.button.active {
  border-color: rgba(255, 255, 255, 0.28);
}

.text {
  color: rgba(255, 255, 255, 1);
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.icon {
  display: inline-block;
  height: 28px;
  width: 28px;
  background: url('/icon_arrow-d93e5a7d.png') no-repeat center;
  background-size: 100% 100%;
  transform: rotate(180deg);
  margin-left: 8px;
  margin-right: 10px;
  transition: transform 0.25s ease-out;
}

.button:hover .icon {
  transform: rotate(180deg) translateX(-2px);
}

@media (max-width: 768px) {
  .scene-switch {
    right: 12px;
    gap: 12px;
  }

  .button {
    padding: 10px 0 10px 14px;
    border-radius: 12px;
  }

  .text {
    font-size: 14px;
  }

  .icon {
    width: 22px;
    height: 22px;
    margin-left: 6px;
    margin-right: 8px;
  }
}
</style>
