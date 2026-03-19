<template>
  <div
    v-for="point in visibleHotspots"
    :key="point.id"
    class="hotspot-anchor"
    :class="{ visible: point.isVisible }"
    :style="{
      transform: `translateX(${point.screenX || 0}px) translateY(${point.screenY || 0}px)`,
      left: '50%',
      top: '50%'
    }"
  >
    <div class="hotspot-frame">
      <button
        class="hotspot"
        :style="{
          '--hotspot-color': point.style?.color || (point.type === 'sensor' ? '#34a4ff' : point.type === 'control' ? '#ff9f3f' : '#49e56f'),
          width: (point.style?.size || 68) + 'px',
          height: (point.style?.size || 68) + 'px'
        }"
        @click="handleClick(point)"
      >
        <div class="hotspot-pulse" />
        <div class="hotspot-core">
          <span class="hotspot-icon">{{ point.icon || '•' }}</span>
        </div>
      </button>

      <div class="hotspot-label">
        <div class="label-head">
          <span class="label-icon">{{ point.icon || '•' }}</span>
          <div class="label-inline">
            <p class="label-title">
              {{ point.title }}
            </p>
            <p class="label-desc">
              {{ point.description }}
            </p>
          </div>
        </div>

        <div
          v-if="point.type === 'sensor' && point.payload"
          class="sensor-data"
        >
          <div
            v-for="metric in sensorMetrics"
            :key="metric.key"
            class="data-card"
          >
            <span class="data-label">{{ metric.label }}</span>
            <strong class="data-value">{{ point.payload?.[metric.key] }}{{ metric.suffix }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { appUiConfig } from '@/config/appConfig'

const sensorMetrics = appUiConfig.hotspot.tooltip.sensorMetrics
const tooltipMinWidth = `${appUiConfig.hotspot.tooltip.minWidth}px`
const tooltipMaxWidth = `${appUiConfig.hotspot.tooltip.maxWidth}px`

defineProps({
  visibleHotspots: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['hotspot-click'])

function handleClick(point) {
  emit('hotspot-click', point)
}
</script>

<style scoped>
.hotspot-anchor {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 100;
  pointer-events: none;
}

.hotspot-anchor.visible {
  display: block;
}

.hotspot-anchor:not(.visible) {
  display: none;
}

.hotspot-frame {
  position: relative;
  transform: translate(-50%, -50%);
}

.hotspot {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  pointer-events: auto;
  transition: transform 0.2s ease, filter 0.2s ease;
}

.hotspot:hover {
  transform: scale(1.04);
  filter: brightness(1.08);
}

.hotspot-pulse {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 64px;
  height: 64px;
  margin-left: -32px;
  margin-top: -32px;
}

.hotspot-pulse::before {
  display: inline-block;
  content: '';
  width: 64px;
  height: 64px;
  background-image: url('/interactive-5a591ffc.png');
  background-repeat: no-repeat;
  background-position: 0 0;
  background-size: 100%;
  background-position-y: 0;
  animation: interactivePointAnimation 2s steps(24) forwards infinite;
  animation-fill-mode: both;
  filter: drop-shadow(0 0 10px color-mix(in srgb, var(--hotspot-color) 64%, transparent));
}

.hotspot-core {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hotspot-icon {
  position: relative;
  z-index: 1;
  color: #ffffff;
  font-size: 22px;
  line-height: 1;
  filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.35));
}

@keyframes interactivePointAnimation {
  from {
    background-position-y: 0;
  }

  to {
    background-position-y: -1536px;
  }
}

.hotspot-label {
  position: absolute;
  top: calc(100% + 14px);
  left: 50%;
  min-width: v-bind(tooltipMinWidth);
  max-width: v-bind(tooltipMaxWidth);
  padding: 14px;
  border-radius: 18px;
  transform: translateX(-50%) translateY(-6px);
  opacity: 0;
  visibility: hidden;
  transition: all 0.22s ease;
  pointer-events: none;
  background: rgba(8, 14, 24, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 46px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(18px);
}

.hotspot-frame:hover .hotspot-label {
  opacity: 1;
  visibility: visible;
  transform: translateX(-50%) translateY(0);
}

.label-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.label-icon {
  font-size: 20px;
  line-height: 1;
}

.label-inline {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.label-title {
  margin: 0;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
}

.label-desc {
  margin: 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
  line-height: 1.4;
}

.sensor-data {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.data-card {
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.data-label {
  display: block;
  margin-bottom: 6px;
  color: rgba(255, 255, 255, 0.52);
  font-size: 10px;
  letter-spacing: 0.06em;
}

.data-value {
  color: #8fd8ff;
  font-size: 16px;
  font-weight: 700;
}

@media (max-width: 768px) {
  .hotspot-pulse {
    width: 54px;
    height: 54px;
    margin-left: -27px;
    margin-top: -27px;
  }

  .hotspot-pulse::before {
    width: 54px;
    height: 54px;
  }

  .hotspot-label {
    min-width: 190px;
    padding: 12px;
  }
}
</style>
