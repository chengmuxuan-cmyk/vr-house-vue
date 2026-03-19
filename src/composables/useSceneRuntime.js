import { computed, ref, shallowRef } from 'vue'
import useHotspots from '@/composables/useHotspots'
import SceneManager from '@/core/SceneManager'
import { getAppHeader, getDefaultSceneId } from '@/config/sceneConfig'
import sceneService from '@/services/sceneService'

// 深拷贝热点数据，避免后续运行时修改污染原始配置
function cloneHotspots(items = []) {
  return items.map((item) => ({
    ...item,
    position: item.position?.clone?.() || null,
    direction: item.direction?.clone?.() || null,
    payload: item.payload ? { ...item.payload } : null,
    actions: item.actions?.map((action) => ({ ...action })) || [],
    tooltip: item.tooltip ? { ...item.tooltip } : null,
    meta: item.meta ? { ...item.meta } : {},
    style: item.style ? { ...item.style } : undefined,
  }))
}

// 将相机与场景 enter 视角同步，保证首次进入时视角正确
function syncCameraToScene(camera, controls, sceneConfig) {
  const enterCamera = sceneConfig?.camera?.enter
  if (!camera || !controls || !enterCamera) {
    return
  }

  camera.position.set(
    enterCamera.position.x,
    enterCamera.position.y,
    enterCamera.position.z,
  )
  controls.target.set(
    enterCamera.target.x,
    enterCamera.target.y,
    enterCamera.target.z,
  )
  controls.update()
}

export function useSceneRuntime(options = {}) {
  const { startLoading } = options

  const currentRoom = ref(getDefaultSceneId())
  const sceneManagerRef = shallowRef(null)
  const hotspotSystemRef = shallowRef(null)
  const hotspotSource = ref('config')
  const sceneRegistry = shallowRef({})
  const appHeader = ref(getAppHeader())
  const rooms = ref([])
  const isTransitioning = ref(false)

  const headerMeta = computed(() => {
    const currentScene = sceneRegistry.value[currentRoom.value]
    return {
      title: currentScene?.header?.title || appHeader.value.title,
      subtitle: currentScene?.header?.subtitle || appHeader.value.subtitle,
    }
  })

  const visibleHotspots = computed(() => {
    if (isTransitioning.value) {
      return []
    }

    return hotspotSystemRef.value?.visibleHotspots?.value || []
  })

  const hotspots = computed(() => hotspotSystemRef.value?.hotspots?.value || [])

  // 运行时配置只拉一次，后续复用缓存
  async function ensureRuntimeConfig() {
    if (Object.keys(sceneRegistry.value).length > 0) {
      return sceneRegistry.value
    }

    const runtimeConfig = await sceneService.loadSceneRuntimeConfig()
    sceneRegistry.value = runtimeConfig.scenes || {}
    rooms.value = Object.values(sceneRegistry.value)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((scene) => ({ id: scene.id, name: scene.name }))
    appHeader.value = runtimeConfig.header || getAppHeader()
    hotspotSource.value = runtimeConfig.source || 'config'

    if (!sceneRegistry.value[currentRoom.value]) {
      currentRoom.value = runtimeConfig.defaultSceneId || Object.keys(sceneRegistry.value)[0] || currentRoom.value
    }

    return sceneRegistry.value
  }

  // 统一从 config / api 拉取热点，并转换为运行时副本
  async function resolveSceneHotspots(roomId) {
    const registry = await ensureRuntimeConfig()
    const sceneHotspots = await sceneService.loadSceneHotspots(roomId, registry)
    hotspotSource.value = sceneService.getSceneDataSource()
    return cloneHotspots(sceneHotspots)
  }

  // 创建热点系统，并在初始化时装载当前场景热点
  async function createHotspotSystem({ scene, camera, getRaycaster, getSizes }) {
    const hotspotSystem = useHotspots({
      getCamera: () => camera,
      getScene: () => scene,
      getRaycaster,
      getSizes,
      getCurrentRoom: () => currentRoom.value,
      initialHotspots: [],
    })

    hotspotSystemRef.value = hotspotSystem

    const initialHotspots = await resolveSceneHotspots(currentRoom.value)
    if (initialHotspots.length > 0) {
      hotspotSystem.initHotspotsFromData(initialHotspots, currentRoom.value)
    }

    return hotspotSystem
  }

  // 初始化场景运行时：加载场景贴图、创建热点系统、同步相机
  async function initializeSceneRuntime({ scene, camera, controls, getRaycaster, getSizes }) {
    const registry = await ensureRuntimeConfig()
    syncCameraToScene(camera, controls, registry[currentRoom.value])

    const hotspotSystem = await createHotspotSystem({ scene, camera, getRaycaster, getSizes })
    const sceneManager = new SceneManager(scene, camera, controls, registry)
    sceneManagerRef.value = sceneManager

    await sceneManager.loadRooms()
    sceneManager.currentRoomId = currentRoom.value

    const currentRoomData = sceneManager.getRoom(currentRoom.value)
    if (currentRoomData?.background) {
      sceneManager.getScene().background = currentRoomData.background
    }

    if (typeof startLoading === 'function') {
      startLoading(undefined, async () => {
        await new Promise((resolve) => setTimeout(resolve, 100))
      })
    }

    return { sceneManager, hotspotSystem }
  }

  // 切换房间并更新热点（带过渡）
  async function switchRoom(roomId) {
    if (!sceneManagerRef.value || currentRoom.value === roomId) {
      return
    }

    isTransitioning.value = true

    try {
      await sceneManagerRef.value.switchToRoom(roomId, true, 1000)
      currentRoom.value = roomId

      if (hotspotSystemRef.value?.updateHotspotData) {
        hotspotSystemRef.value.updateHotspotData(await resolveSceneHotspots(roomId), roomId)
      }
    } finally {
      isTransitioning.value = false
    }
  }

  function getSceneDetail(roomId = currentRoom.value) {
    return sceneRegistry.value[roomId] || null
  }

  function dispose() {
    sceneManagerRef.value?.dispose()
    sceneManagerRef.value = null
    hotspotSystemRef.value = null
  }

  return {
    currentRoom,
    rooms,
    headerMeta,
    hotspotSource,
    hotspotSystemRef,
    visibleHotspots,
    hotspots,
    sceneRegistry,
    isTransitioning,
    ensureRuntimeConfig,
    initializeSceneRuntime,
    resolveSceneHotspots,
    switchRoom,
    getSceneDetail,
    dispose,
  }
}

export default useSceneRuntime
