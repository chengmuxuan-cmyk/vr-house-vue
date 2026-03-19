<template>
  <div
    v-if="visible"
    class="hotspot-debug-panel"
  >
    <div class="debug-meta">
      room: {{ room }}
    </div>
    <div class="debug-meta">
      source: {{ state.source }}
    </div>
    <div class="debug-meta">
      all: {{ state.total }}
    </div>
    <div class="debug-meta">
      current: {{ state.current }}
    </div>
    <div class="debug-meta">
      shown: {{ state.shown }}
    </div>

    <div class="hotspot-debug-item">
      <div>camera: {{ camera.positionText }}</div>
      <div v-if="showCamera">
        target: {{ camera.targetText }}
      </div>
      <div class="debug-actions compact">
        <button
          class="debug-button"
          @click="$emit('copy-camera', 'enter')"
        >
          copy enter
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-camera', 'leave')"
        >
          copy leave
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-camera', 'full')"
        >
          copy camera
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-scene', currentRoom)"
        >
          copy scene
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-scene-json', currentRoom)"
        >
          copy scene json
        </button>
      </div>
      <div
        v-if="showSnippets"
        class="debug-snippet"
      >
        {{ camera.enterSnippet }}
      </div>
      <div
        v-if="showSnippets"
        class="debug-snippet"
      >
        {{ camera.leaveSnippet }}
      </div>
    </div>

    <div class="hotspot-debug-item">
      <div class="debug-title">
        scenes
      </div>
      <div class="debug-scene-list">
        <button
          v-for="scene in rooms"
          :key="scene.id"
          class="debug-chip"
          :class="{ active: scene.id === currentRoom }"
          @click="$emit('switch-room', scene.id)"
        >
          {{ scene.name }}
        </button>
      </div>
    </div>

    <div
      v-for="item in state.items"
      :key="item.id"
      class="hotspot-debug-item"
    >
      <div>{{ item.id }} | {{ item.title }} | {{ item.type }} | visible: {{ item.isVisible ? 'yes' : 'no' }}</div>
      <div>mode: {{ item.anchorMode }}</div>
      <div>x: {{ item.screenX }} y: {{ item.screenY }} z: {{ item.ndcZ }}</div>
      <div v-if="showDirection && item.direction">
        dir: {{ item.direction }}
      </div>
      <div class="debug-actions compact">
        <button
          class="debug-button"
          @click="$emit('begin-edit', item.id)"
        >
          edit
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-hotspot', item.id)"
        >
          copy hotspot
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-hotspot-json', item.id)"
        >
          copy hotspot json
        </button>
      </div>
    </div>

    <div
      v-if="editor.active"
      class="hotspot-debug-item"
    >
      <div>editing: {{ editor.hotspotId }}</div>
      <div>drag x: {{ editor.x.toFixed(1) }} y: {{ editor.y.toFixed(1) }}</div>
      <div v-if="showDirection">
        dir: {{ editor.directionText }}
      </div>
      <div
        v-if="showSnippets"
        class="debug-snippet"
      >
        {{ editor.directionSnippet }}
      </div>
      <div
        v-if="showSnippets"
        class="debug-snippet"
      >
        {{ editor.hotspotSnippet }}
      </div>
      <div class="debug-actions">
        <button
          class="debug-button"
          @click="$emit('sync-editor')"
        >
          sync current
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-hotspot', editor.hotspotId)"
        >
          copy editing
        </button>
        <button
          class="debug-button"
          @click="$emit('copy-hotspot-json', editor.hotspotId)"
        >
          copy json
        </button>
        <button
          class="debug-button"
          @click="$emit('stop-edit')"
        >
          stop
        </button>
      </div>
    </div>
  </div>

  <div
    v-if="visible && editor.active"
    class="hotspot-drag-marker"
    :style="{ left: `calc(50% + ${editor.markerX}px)`, top: `calc(50% + ${editor.markerY}px)` }"
    @pointerdown="$emit('start-drag', $event)"
  />
</template>

<script setup>
import { appUiConfig } from '@/config/appConfig'

const showCamera = appUiConfig.debug.visibleFields.camera
const showDirection = appUiConfig.debug.visibleFields.hotspotDirection
const showSnippets = appUiConfig.debug.visibleFields.snippets

defineProps({
  visible: { type: Boolean, default: false },
  room: { type: String, default: '' },
  rooms: { type: Array, default: () => [] },
  currentRoom: { type: String, default: '' },
  state: { type: Object, required: true },
  camera: { type: Object, required: true },
  editor: { type: Object, required: true },
})

defineEmits([
  'begin-edit',
  'sync-editor',
  'stop-edit',
  'start-drag',
  'copy-camera',
  'copy-hotspot',
  'copy-hotspot-json',
  'copy-scene',
  'copy-scene-json',
  'switch-room',
])
</script>

<style scoped>
.hotspot-debug-panel {
  position: fixed;
  top: 84px;
  left: 16px;
  z-index: 1000;
  width: min(360px, calc(100vw - 32px));
  max-height: calc(100vh - 120px);
  overflow: auto;
  padding: 12px;
  background: rgba(0, 0, 0, 0.76);
  color: #fff;
  font-size: 12px;
  line-height: 1.5;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 12px;
  backdrop-filter: blur(8px);
}

.debug-meta {
  font-variant-numeric: tabular-nums;
}

.hotspot-debug-item {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.debug-title {
  margin-bottom: 8px;
  color: #8fd3ff;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.debug-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.debug-actions.compact {
  margin-top: 6px;
}

.debug-button,
.debug-chip {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  background: #2c82ff;
  color: #fff;
  cursor: pointer;
}

.debug-chip {
  background: rgba(255, 255, 255, 0.12);
}

.debug-chip.active {
  background: #2c82ff;
}

.debug-scene-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.debug-snippet {
  margin-top: 6px;
  color: #8fd3ff;
  word-break: break-all;
  white-space: pre-wrap;
}

.hotspot-drag-marker {
  position: fixed;
  width: 18px;
  height: 18px;
  margin-left: -9px;
  margin-top: -9px;
  z-index: 1100;
  border: 2px solid #ff5a5a;
  border-radius: 999px;
  background: rgba(255, 90, 90, 0.28);
  box-shadow: 0 0 0 6px rgba(255, 90, 90, 0.12);
  cursor: grab;
}
</style>
