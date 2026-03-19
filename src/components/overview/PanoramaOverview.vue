<template>
  <section class="overview">
    <div class="overview__panel">
      <div class="overview__header">
        <div>
          <h2 class="overview__title">全景总览</h2>
          <p class="overview__subtitle">当前展示所有场景与热点信息</p>
        </div>
        <div class="overview__meta">
          <span>场景数 {{ rooms.length }}</span>
          <span>热点数 {{ hotspots.length }}</span>
        </div>
      </div>

      <div class="overview__grid">
        <article
          v-for="room in rooms"
          :key="room.id"
          class="overview__card"
        >
          <div class="overview__card-header">
            <h3>{{ room.name }}</h3>
            <span class="overview__tag">{{ room.id }}</span>
          </div>

          <div class="overview__room-meta">
            <span v-if="room.description">{{ room.description }}</span>
            <span v-else>场景信息已就绪</span>
          </div>

          <div class="overview__hotspots">
            <div
              v-for="point in getRoomHotspots(room.id)"
              :key="point.id"
              class="overview__hotspot"
            >
              <div class="overview__hotspot-title">
                <span class="overview__dot" />
                <span>{{ point.title || point.name || point.id }}</span>
                <span class="overview__type">{{ getHotspotTypeLabel(point.type) }}</span>
              </div>
              <div
                v-if="point.type === 'sensor' && point.payload"
                class="overview__metrics"
              >
                <span v-if="point.payload.temperature != null">温度 {{ point.payload.temperature }}°C</span>
                <span v-if="point.payload.humidity != null">湿度 {{ point.payload.humidity }}%</span>
              </div>
              <div
                v-else-if="point.type === 'control'"
                class="overview__metrics"
              >
                <span>控制类热点已预留</span>
              </div>
              <div
                v-else
                class="overview__metrics"
              >
                <span>{{ point.description || '信息热点' }}</span>
              </div>
            </div>

            <div
              v-if="getRoomHotspots(room.id).length === 0"
              class="overview__empty"
            >
              暂无热点
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
const props = defineProps({
  rooms: {
    type: Array,
    default: () => [],
  },
  hotspots: {
    type: Array,
    default: () => [],
  },
})

function getRoomHotspots(roomId) {
  return props.hotspots.filter((point) => point.roomId === roomId)
}

function getHotspotTypeLabel(type) {
  if (type === 'sensor') {
    return '传感器'
  }
  if (type === 'control') {
    return '控制'
  }
  if (type === 'info') {
    return '信息'
  }
  return '热点'
}
</script>

<style scoped>
.overview {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 120px 40px 40px;
  background: radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.06), transparent 55%),
    radial-gradient(circle at 80% 0%, rgba(80, 140, 255, 0.18), transparent 60%),
    rgba(10, 12, 16, 0.88);
  backdrop-filter: blur(10px);
}

.overview__panel {
  width: min(1200px, 100%);
  max-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  color: #fff;
}

.overview__header {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: flex-end;
}

.overview__title {
  margin: 0 0 6px;
  font-size: 28px;
  letter-spacing: 1px;
}

.overview__subtitle {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
}

.overview__meta {
  display: flex;
  gap: 14px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.overview__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  overflow: auto;
  padding-bottom: 20px;
}

.overview__card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 220px;
}

.overview__card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.overview__card-header h3 {
  margin: 0;
  font-size: 18px;
}

.overview__tag {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
}

.overview__room-meta {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

.overview__hotspots {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.overview__hotspot {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: 10px 12px;
}

.overview__hotspot-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.overview__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4cc3ff, #4aff9a);
  box-shadow: 0 0 8px rgba(76, 195, 255, 0.8);
}

.overview__type {
  margin-left: auto;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.overview__metrics {
  margin-top: 6px;
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.overview__empty {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  padding: 8px 0;
}

@media (max-width: 768px) {
  .overview {
    padding: 100px 18px 24px;
  }

  .overview__header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
