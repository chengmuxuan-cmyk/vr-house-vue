<template>
  <div class="header">
    <div class="logo-box">
      <span class="logo-icon">{{ badge }}</span>
      <h1 class="title">
        {{ title }}
      </h1>
    </div>

    <div
      v-if="modes.length"
      class="mode-tabs"
    >
      <button
        v-for="item in modes"
        :key="item.id"
        class="mode-tab"
        :class="{ active: item.id === mode }"
        type="button"
        @click="emit('change-mode', item.id)"
      >
        {{ item.label }}
      </button>
    </div>

    <p class="subtitle">
      {{ subtitle }}
    </p>
  </div>
</template>

<script setup>
defineProps({
  badge: {
    type: String,
    default: '3D',
  },
  title: {
    type: String,
    default: '312 全景漫游',
  },
  subtitle: {
    type: String,
    default: '办公室 · 走廊沉浸式体验',
  },
  mode: {
    type: String,
    default: 'tour',
  },
  modes: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['change-mode'])
</script>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  z-index: 100;
  animation: slideInDown 0.6s ease-out;
  gap: 16px;
}

@keyframes slideInDown {
  from {
    opacity: 0;
    transform: translateY(-50px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.logo-box {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.logo-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.title {
  font-size: 24px;
  font-weight: 700;
  color: white;
  margin: 0;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.mode-tabs {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.mode-tab {
  border: none;
  color: rgba(255, 255, 255, 0.7);
  background: transparent;
  padding: 6px 18px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.mode-tab:hover {
  color: #fff;
}

.mode-tab.active {
  color: #111;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
}

.subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  margin: 0;
  font-weight: 400;
  text-align: right;
  max-width: 280px;
}

@media (max-width: 768px) {
  .header {
    padding: 0 20px;
    height: 60px;
    gap: 12px;
  }

  .title {
    font-size: 18px;
  }

  .subtitle {
    font-size: 12px;
    text-align: right;
  }

  .mode-tabs {
    padding: 4px;
    gap: 6px;
  }

  .mode-tab {
    padding: 4px 12px;
    font-size: 12px;
  }
}
</style>
