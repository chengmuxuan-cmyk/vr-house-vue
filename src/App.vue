<template>
  <div class="vr-container">
    <VRViewer
      ref="vrViewer"
      :initial-room="currentRoom"
      @scene-ready="handleSceneReady"
    />

    <SceneTransition :visible="isTransitioning" />

    <LoadingScreen
      :visible="isLoading"
      :message="loadingMessage"
      :percent="loadingPercent"
    />

    <HeaderBar
      :badge="headerBadge"
      :title="headerMeta.title"
      :subtitle="headerMeta.subtitle"
      :mode="viewMode"
      :modes="viewModes"
      @change-mode="handleModeChange"
    />

    <SceneSwitcher
      v-if="isTourMode"
      :rooms="rooms"
      :current-room="currentRoom"
      @switch-room="handleSwitchToRoom"
    />

    <PanoramaOverview
      v-if="!isTourMode"
      :rooms="rooms"
      :hotspots="hotspots"
    />

    <HotspotLayer
      :visible-hotspots="isTourMode ? visibleHotspots : []"
      @hotspot-click="handleHotspotClick"
    />

    <HotspotDebugPanel
      :visible="debugPanelVisible"
      :room="currentRoom"
      :rooms="rooms"
      :current-room="currentRoom"
      :state="debugState"
      :camera="debugCamera"
      :editor="debugEditor"
      @begin-edit="beginEdit"
      @sync-editor="syncEditorToCurrent"
      @stop-edit="stopEdit"
      @start-drag="startMarkerDrag"
      @copy-camera="copyCameraSnippet"
      @copy-hotspot="copyHotspotSnippet"
      @copy-hotspot-json="copyHotspotJson"
      @copy-scene="copySceneSnippet"
      @copy-scene-json="copySceneJson"
      @switch-room="switchSceneFromDebug"
    />

    <SensorInfoModal
      v-if="isTourMode"
      :visible="sensorModal.visible"
      :point="sensorModal.point"
      @close="closeSensorModal"
    />

    <TipsBar :text="tipsText" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import appUiConfig, { getHeaderBadge, getTipsText } from '@/config/appConfig'
import useLoading from '@/composables/useLoading'
import useSceneRuntime from '@/composables/useSceneRuntime'
import useHotspotDebugger from '@/composables/useHotspotDebugger'
import useSensorModal from '@/composables/useSensorModal'
import useViewerFrameTasks from '@/composables/useViewerFrameTasks'
import { toast } from '@/utils'
import VRViewer from '@/components/viewer/VRViewer.vue'
import SceneTransition from '@/components/viewer/SceneTransition.vue'
import LoadingScreen from '@/components/viewer/LoadingScreen.vue'
import HeaderBar from '@/components/layout/HeaderBar.vue'
import SceneSwitcher from '@/components/layout/SceneSwitcher.vue'
import TipsBar from '@/components/layout/TipsBar.vue'
import HotspotLayer from '@/components/hotspot/HotspotLayer.vue'
import HotspotDebugPanel from '@/components/debug/HotspotDebugPanel.vue'
import SensorInfoModal from '@/components/modals/SensorInfoModal.vue'
import PanoramaOverview from '@/components/overview/PanoramaOverview.vue'

const vrViewer = ref(null)
const headerBadge = getHeaderBadge()
const tipsText = getTipsText()
const viewModes = appUiConfig.viewMode?.modes ?? []
const viewMode = ref(appUiConfig.viewMode?.default || 'tour')
const isTourMode = computed(() => viewMode.value === 'tour')

const { isLoading, loadingMessage, loadingPercent, startLoading } = useLoading()
const {
  currentRoom,
  rooms,
  headerMeta,
  hotspotSource,
  hotspots,
  visibleHotspots,
  initializeSceneRuntime,
  switchRoom,
  getSceneDetail,
  dispose,
  isTransitioning,
} = useSceneRuntime({ startLoading })
const { sensorModal, openSensorModal, closeSensorModal } = useSensorModal()
const { registerViewerTask, clearViewerTasks } = useViewerFrameTasks(vrViewer)

const {
  debugPanelVisible,
  debugState,
  debugCamera,
  debugEditor,
  beginEdit,
  syncEditorToCurrent,
  stopEdit,
  startMarkerDrag,
  copyCameraSnippet,
  copyHotspotSnippet,
  copyHotspotJson,
  copySceneSnippet,
  copySceneJson,
  switchSceneFromDebug,
} = useHotspotDebugger({
  currentRoom,
  rooms,
  hotspotSource,
  hotspots,
  vrViewer,
  getSceneDetail,
  onSwitchRoom: async (roomId) => {
    await handleSwitchToRoom(roomId)
  },
})

async function handleSceneReady({ scene, camera, controls }) {
  try {
    const runtime = await initializeSceneRuntime({
      scene,
      camera,
      controls,
      getRaycaster: () => vrViewer.value?.getRaycaster?.(),
      getSizes: () => vrViewer.value?.getSizes?.(),
    })

    registerViewerTask('hotspots', () => {
      runtime.hotspotSystem.updateHotspots()
    })
    vrViewer.value?.startAnimationLoop()
  } catch (error) {
    console.error('场景初始化失败:', error)
    toast('场景初始化失败，请检查资源配置')
  }
}

async function handleSwitchToRoom(roomId) {
  try {
    await switchRoom(roomId)
  } catch (error) {
    console.error('切换房间失败:', error)
    toast('切换场景失败，请重试')
  }
}

async function handleHotspotClick(point) {
  if (!isTourMode.value) {
    return
  }

  if (point.type === 'sensor') {
    openSensorModal(point)
    return
  }

  if (point.type === 'control') {
    toast(`${point.title}：控制型热点已预留，后续可直接接设备控制 API`)
    return
  }

  if (point.type === 'info' && point.targetRoomId) {
    await handleSwitchToRoom(point.targetRoomId)
    return
  }

  if (point.title && point.description) {
    toast(`您点击了：${point.title}\n${point.description}`)
  }
}

function handleModeChange(modeId) {
  viewMode.value = modeId
}

onBeforeUnmount(() => {
  clearViewerTasks()
  dispose()
})
</script>

<style scoped>
.vr-container {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>
