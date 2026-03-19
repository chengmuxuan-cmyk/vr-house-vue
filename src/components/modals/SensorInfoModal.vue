<template>
  <div
    v-if="visible && point"
    class="sensor-modal-backdrop"
    @click="$emit('close')"
  >
    <div
      class="sensor-modal"
      @click.stop
    >
      <div class="sensor-modal-header">
        <div>
          <p class="sensor-modal-kicker">
            {{ uiConfig.kicker }}
          </p>
          <h3>{{ point.title }}</h3>
        </div>
        <button
          class="sensor-modal-close"
          @click="$emit('close')"
        >
          ×
        </button>
      </div>
      <p class="sensor-modal-desc">
        {{ point.description }}
      </p>
      <div class="sensor-gauge-row">
        <div class="sensor-gauge sensor-gauge-blue">
          <div class="sensor-gauge-circle">
            <strong>{{ sensorPayload.temperature }}</strong>
            <span>°C</span>
          </div>
          <p>{{ uiConfig.labels.temperature }}</p>
        </div>
        <div class="sensor-gauge sensor-gauge-cyan">
          <div class="sensor-gauge-circle">
            <strong>{{ sensorPayload.humidity }}</strong>
            <span>%</span>
          </div>
          <p>{{ uiConfig.labels.humidity }}</p>
        </div>
      </div>
      <div class="sensor-metrics">
        <div class="sensor-card">
          <span class="sensor-card-label">{{ uiConfig.labels.status }}</span>
          <strong>{{ sensorPayload.status || uiConfig.defaults.status }}</strong>
        </div>
        <div class="sensor-card">
          <span class="sensor-card-label">{{ uiConfig.labels.sampling }}</span>
          <strong>{{ sensorPayload.sampling || uiConfig.defaults.sampling }}</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { appUiConfig } from '@/config/appConfig'

const props = defineProps({
  visible: { type: Boolean, default: false },
  point: { type: Object, default: null },
})

defineEmits(['close'])

const sensorPayload = computed(() => props.point?.payload || {})
const uiConfig = appUiConfig.sensorModal
</script>

<style scoped>
.sensor-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(6, 10, 18, 0.56);
  backdrop-filter: blur(10px);
}

.sensor-modal {
  width: min(460px, 100%);
  padding: 24px;
  border-radius: 24px;
  background:
    radial-gradient(circle at top right, rgba(88, 190, 255, 0.22), transparent 32%),
    radial-gradient(circle at bottom left, rgba(41, 130, 255, 0.18), transparent 36%),
    linear-gradient(180deg, rgba(14, 22, 34, 0.98), rgba(9, 14, 23, 0.98));
  border: 1px solid rgba(132, 203, 255, 0.16);
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.42);
  color: #eef6ff;
}

.sensor-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.sensor-modal-header h3 {
  margin: 4px 0 0;
  font-size: 24px;
  font-weight: 700;
}

.sensor-modal-kicker {
  margin: 0;
  color: #79c6ff;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.sensor-modal-close {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}

.sensor-modal-desc {
  margin: 14px 0 0;
  color: rgba(238, 246, 255, 0.74);
  line-height: 1.6;
}

.sensor-gauge-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.sensor-gauge {
  padding: 16px 12px 12px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  text-align: center;
}

.sensor-gauge-circle {
  width: 120px;
  height: 120px;
  margin: 0 auto 12px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  gap: 4px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.02));
  border: 8px solid rgba(255, 255, 255, 0.08);
}

.sensor-gauge-blue .sensor-gauge-circle {
  box-shadow: inset 0 0 24px rgba(98, 182, 255, 0.16), 0 0 26px rgba(67, 142, 255, 0.18);
}

.sensor-gauge-cyan .sensor-gauge-circle {
  box-shadow: inset 0 0 24px rgba(104, 228, 255, 0.14), 0 0 26px rgba(88, 190, 255, 0.18);
}

.sensor-gauge-circle strong {
  font-size: 36px;
  font-weight: 800;
}

.sensor-gauge-circle span {
  margin-top: 10px;
  color: rgba(238, 246, 255, 0.62);
}

.sensor-gauge p {
  margin: 0;
  color: rgba(238, 246, 255, 0.7);
  font-size: 12px;
}

.sensor-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.sensor-card {
  padding: 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.sensor-card-label {
  display: block;
  margin-bottom: 8px;
  color: rgba(238, 246, 255, 0.62);
  font-size: 12px;
}

.sensor-card strong {
  font-size: 22px;
  font-weight: 700;
}
</style>
